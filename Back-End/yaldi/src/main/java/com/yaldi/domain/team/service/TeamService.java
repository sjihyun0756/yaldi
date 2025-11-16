package com.yaldi.domain.team.service;

import com.yaldi.domain.notification.entity.Notification;
import com.yaldi.domain.notification.service.NotificationService;
import com.yaldi.domain.project.entity.Project;
import com.yaldi.domain.project.repository.ProjectRepository;
import com.yaldi.domain.team.dto.request.CreateTeamRequest;
import com.yaldi.domain.team.dto.request.InviteTeamMemberRequest;
import com.yaldi.domain.team.dto.request.UpdateTeamNameRequest;
import com.yaldi.domain.team.dto.response.*;
import com.yaldi.domain.team.entity.Team;
import com.yaldi.domain.team.entity.UserTeamActionType;
import com.yaldi.domain.team.entity.UserTeamHistory;
import com.yaldi.domain.team.entity.UserTeamRelation;
import com.yaldi.domain.team.repository.TeamRepository;
import com.yaldi.domain.team.repository.UserTeamHistoryRepository;
import com.yaldi.domain.team.repository.UserTeamRelationRepository;
import com.yaldi.domain.user.entity.User;
import com.yaldi.domain.user.repository.UserRepository;
import com.yaldi.global.exception.GeneralException;
import com.yaldi.global.mail.MailService;
import com.yaldi.global.response.status.ErrorStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TeamService {

    private final TeamRepository teamRepository;
    private final UserTeamRelationRepository userTeamRelationRepository;
    private final UserTeamHistoryRepository userTeamHistoryRepository;
    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final MailService mailService;
    private final NotificationService notificationService;

    public List<TeamResponse> getUserTeams(Integer userKey) {
        List<UserTeamRelation> userTeamRelations = userTeamRelationRepository.findByUser_UserKey(
                userKey);

        List<Integer> teamKeys = userTeamRelations.stream()
                .map(relation -> relation.getTeam().getTeamKey())
                .collect(Collectors.toList());

        List<Team> teams = teamRepository.findActiveTeamsByIds(teamKeys);

        return teams.stream()
                .map(TeamResponse::from)
                .collect(Collectors.toList());
    }

    public List<TeamResponse> getOwnedTeams(Integer userKey) {
        List<Team> ownedTeams = teamRepository.findByOwnerUserKey(userKey);
        return ownedTeams.stream()
                .map(TeamResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public TeamResponse createTeam(Integer userKey, CreateTeamRequest request) {
        // 전체 서비스에서 팀명 중복 확인
        if (teamRepository.existsByName(request.name())) {
            throw new GeneralException(ErrorStatus.TEAM_DUPLICATE_NAME);
        }

        User owner = getUser(userKey);
        Team team = Team.builder()
                .owner(owner)
                .name(request.name())
                .build();

        Team savedTeam = teamRepository.save(team);

        // 팀 생성자는 바로 팀 멤버로 추가
        UserTeamRelation relation = UserTeamRelation.builder()
                .user(owner)
                .team(savedTeam)
                .build();

        userTeamRelationRepository.save(relation);
        log.info("팀생성:: 팀키={}, 팀명={}, 오너={}", savedTeam.getTeamKey(), savedTeam.getName(),
                savedTeam.getOwner().getUserKey());
        return TeamResponse.from(savedTeam);
    }

    public TeamResponse getTeamDetail(Integer userKey, Integer teamKey) {
        Team team = getTeamWithMembershipCheck(teamKey, userKey);
        return TeamResponse.from(team);
    }

    @Transactional
    public TeamResponse updateTeamName(Integer userKey, Integer teamKey,
            UpdateTeamNameRequest request) {
        Team team = getTeamWithOwnerCheck(teamKey, userKey);

        if (!team.getName().equals(request.name())) {
            if (teamRepository.existsByName(request.name())) {
                throw new GeneralException(ErrorStatus.TEAM_DUPLICATE_NAME);
            }
        }
        team.updateName(request.name());
        return TeamResponse.from(team);
    }

    @Transactional
    public void deleteTeam(Integer userKey, Integer teamKey) {
        Team team = getTeamWithOwnerCheck(teamKey, userKey);

        List<Project> projects = projectRepository.findByTeamKey(teamKey);
        projects.forEach(project -> {
            project.softDelete();
            projectRepository.save(project);  // 명시적 save
        });

        userTeamRelationRepository.deleteByTeam_TeamKey(teamKey);

        team.softDelete();
        teamRepository.save(team);

        log.info("팀 삭제 완료 :: 팀키={}, 팀명={}, 삭제된 프로젝트 수={}", team.getTeamKey(), team.getName(),
                projects.size());
    }

    public List<TeamMemberResponse> getTeamMembers(Integer userKey, Integer teamKey) {
        Team team = getTeamWithMembershipCheck(teamKey, userKey);

        List<UserTeamRelation> userTeamRelations = userTeamRelationRepository.findByTeam_TeamKeyWithUser(
                teamKey);

        return userTeamRelations.stream()
                .map(relation -> TeamMemberResponse.from(relation, team, relation.getUser()))
                .collect(Collectors.toList());
    }


    @Transactional
    public void expelTeamMember(Integer userKey, Integer teamKey, Integer targetUserKey) {
        Team team = getTeamWithOwnerCheck(teamKey, userKey);

        if (userKey.equals(targetUserKey)) {
            throw new GeneralException(ErrorStatus.TEAM_OWNER_CANNOT_LEAVE);
        }

        UserTeamRelation targetRelation = userTeamRelationRepository.findByUser_UserKeyAndTeam_TeamKey(
                        targetUserKey, teamKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_MEMBER_NOT_FOUND));

        userTeamRelationRepository.delete(targetRelation);

        // 방출 이력 저장
        User actor = getUser(userKey);
        User targetUser = getUser(targetUserKey);

        UserTeamHistory expulsionHistory = UserTeamHistory.builder()
                .team(team)
                .actor(actor)
                .target(targetUser)
                .email(targetUser.getEmail())
                .actionType(UserTeamActionType.MEMBER_EXPULSION)
                .reason("팀 오너에 의한 방출")
                .build();
        userTeamHistoryRepository.save(expulsionHistory);
        log.info("팀 멤버 방출 완료 :: 팀키={}, 방출된 유저={}, 방출한 유저={}", teamKey, targetUserKey, userKey);

        notificationService.notifyUser(
                targetUserKey,
                UserTeamActionType.REMOVED_FROM_TEAM.getValue(),
                team.getName(),
                null);
    }

    @Transactional
    public void leaveTeam(Integer userKey, Integer teamKey) {
        Team team = getActiveTeam(teamKey);

        UserTeamRelation userRelation = userTeamRelationRepository.findByUser_UserKeyAndTeam_TeamKey(
                        userKey, teamKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_MEMBER_NOT_FOUND));

        if (team.getOwner().getUserKey().equals(userKey)) {
            throw new GeneralException(ErrorStatus.TEAM_OWNER_CANNOT_LEAVE);
        }

        userTeamRelationRepository.delete(userRelation);

        // 팀 나가기 이력 저장
        User user = getUser(userKey);
        UserTeamHistory exitHistory = UserTeamHistory.builder()
                .team(team)
                .actor(user)
                .target(user)
                .email(user.getEmail())
                .actionType(UserTeamActionType.MEMBER_EXITED)
                .reason("팀 나가기")
                .build();
        userTeamHistoryRepository.save(exitHistory);
        log.info("팀 탈퇴 완료 :: 팀키={}, 탈퇴한 유저={}", teamKey, userKey);
    }

    @Transactional
    public TeamResponse transferOwnership(Integer userKey, Integer teamKey,
            Integer newOwnerUserKey) {
        Team team = getTeamWithOwnerCheck(teamKey, userKey);

        if (userKey.equals(newOwnerUserKey)) {
            throw new GeneralException(ErrorStatus.BAD_REQUEST);
        }

        boolean isNewOwnerMember = userTeamRelationRepository.existsByUser_UserKeyAndTeam_TeamKey(
                newOwnerUserKey, teamKey);
        if (!isNewOwnerMember) {
            throw new GeneralException(ErrorStatus.TEAM_MEMBER_NOT_FOUND);
        }

        User currentOwner = getUser(userKey);
        User newOwner = getUser(newOwnerUserKey);

        team.updateOwner(newOwner);

        // 오너 변경 이력 저장
        UserTeamHistory ownerChangeHistory = UserTeamHistory.builder()
                .team(team)
                .actor(currentOwner)
                .target(newOwner)
                .email(newOwner.getEmail())
                .actionType(UserTeamActionType.OWNER_CHANGED)
                .reason("팀 오너 양도")
                .build();
        userTeamHistoryRepository.save(ownerChangeHistory);

        notificationService.notifyUser(
                newOwnerUserKey,
                UserTeamActionType.BE_TEAM_OWNER.getValue(),
                team.getName(),
                Long.valueOf(team.getTeamKey()));

        log.info("팀 오너 변경 완료 :: 팀키={}, 이전 오너={}, 새 오너={}", teamKey, userKey, newOwnerUserKey);
        return TeamResponse.from(team);
    }

    @Transactional
    public TeamInvitationResponse inviteTeamMember(Integer userKey, Integer teamKey,
                                                   InviteTeamMemberRequest request) {

        Team team = getTeamWithOwnerCheck(teamKey, userKey);

        User invitedUser = getUser(request.targetUserKey());

        if (invitedUser.getUserKey().equals(userKey)) {
            throw new GeneralException(ErrorStatus.TEAM_CANNOT_INVITE_SELF);
        }

        boolean isAlreadyMember = userTeamRelationRepository.existsByUser_UserKeyAndTeam_TeamKey(
                invitedUser.getUserKey(), teamKey);
        if (isAlreadyMember) {
            throw new GeneralException(ErrorStatus.TEAM_DUPLICATE_MEMBER);
        }

        List<UserTeamHistory> histories = userTeamHistoryRepository
                .findByTeam_TeamKeyAndEmailOrderByCreatedAtAsc(
                        teamKey,
                        invitedUser.getEmail()
                );

        if (!histories.isEmpty()) {
            UserTeamHistory latest = histories.get(histories.size() - 1);

            // 최신 상태가 INVITE_SENT이고 만료되지 않았다면 → 재초대 불가
            if (latest.getActionType() == UserTeamActionType.INVITE_SENT && !latest.isExpired()) {
                throw new GeneralException(ErrorStatus.TEAM_INVITATION_ALREADY_EXISTS);
            }
        }
        User inviter = getUser(userKey);

        // 초대 기록 저장
        UserTeamHistory invitation = UserTeamHistory.builder()
                .team(team)
                .actor(inviter)
                .target(invitedUser)
                .email(invitedUser.getEmail())
                .actionType(UserTeamActionType.INVITE_SENT)
                .reason("팀 초대 전송")
                .build();

        UserTeamHistory savedInvitation = userTeamHistoryRepository.save(invitation);

        notificationService.notifyUser(
                request.targetUserKey(),
                UserTeamActionType.INVITE_SENT.getValue(),
                team.getName(),
                savedInvitation.getUserTeamHistoryKey()
        );

        try {
            mailService.sendTeamInvitation(invitedUser.getEmail(), team.getName(),
                    inviter.getNickname());
            log.info("팀 초대 이메일 발송 완료 :: 팀키={}, 초대자={}, 피초대자={}",
                    teamKey, userKey, invitedUser.getUserKey());
        } catch (Exception e) {
            log.warn("팀 초대 이메일 발송 실패 (초대는 저장됨) :: 팀키={}, 초대자={}, 피초대자={}, 에러={}",
                    teamKey, userKey, invitedUser.getUserKey(), e.getMessage());
        }

        log.info("팀 초대 완료 :: 팀키={}, 초대자={}, 피초대자={}",
                teamKey, userKey, invitedUser.getUserKey());

        return TeamInvitationResponse.from(savedInvitation, team.getName(), inviter.getNickname());
    }


    @Transactional
    public InvitationActionResponse acceptInvitation(Integer userKey, Long invitationKey) {
        User user = getUser(userKey);

        UserTeamHistory invitation = userTeamHistoryRepository.findById(invitationKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_INVITATION_NOT_FOUND));

        // 초대받은 사람이 맞는지 확인
        if (!invitation.getEmail().equals(user.getEmail())) {
            throw new GeneralException(ErrorStatus.TEAM_FORBIDDEN);
        }

        // 이미 처리된 초대인지 확인
        if (invitation.getActionType() != UserTeamActionType.INVITE_SENT) {
            throw new GeneralException(ErrorStatus.TEAM_INVITATION_ALREADY_PROCESSED);
        }

        Team team = invitation.getTeam();

        // 만료된 초대인지 확인
        if (invitation.isExpired()) {
            Notification notification = notificationService.getNotification(
                    UserTeamActionType.INVITE_SENT.getValue(), userKey, invitationKey);
            notification.markAsRead();
            notification.changeType(UserTeamActionType.INVITE_EXPIRED.getValue());
            return InvitationActionResponse.expired(invitationKey, team.getTeamKey());
        }


        // 취소된 초대인지 확인 (초대 이후에 취소 이력이 있는지)
        boolean wasCanceled = userTeamHistoryRepository
                .findByTeam_TeamKeyAndEmailAndActionType(team.getTeamKey(), invitation.getEmail(),
                        UserTeamActionType.INVITE_CANCELED)
                .stream()
                .anyMatch(h -> h.getCreatedAt().isAfter(invitation.getCreatedAt()));

        if (wasCanceled) {
            throw new GeneralException(ErrorStatus.TEAM_INVITATION_CANCELED);
        }

        // 이미 팀 멤버인지 확인
        boolean isAlreadyMember = userTeamRelationRepository.existsByUser_UserKeyAndTeam_TeamKey(
                userKey, team.getTeamKey());
        if (isAlreadyMember) {
            throw new GeneralException(ErrorStatus.TEAM_DUPLICATE_MEMBER);
        }

        // 팀 멤버로 추가
        UserTeamRelation relation = UserTeamRelation.builder()
                .user(user)
                .team(team)
                .build();
        userTeamRelationRepository.save(relation);

        // 수락 기록 저장
        UserTeamHistory acceptedHistory = UserTeamHistory.builder()
                .team(team)
                .actor(user)
                .target(user)
                .email(user.getEmail())
                .actionType(UserTeamActionType.INVITE_ACCEPTED)
                .reason("팀 초대 수락")
                .build();
        userTeamHistoryRepository.save(acceptedHistory);
        Notification notification = notificationService.getNotification(
                UserTeamActionType.INVITE_SENT.getValue(), userKey,
                invitationKey);

        notification.markAsRead();
        notification.changeType(UserTeamActionType.INVITE_ACCEPTED.getValue());

        notificationService.notifyUser(
                userKey,
                UserTeamActionType.ADDED_TO_TEAM.getValue(),
                team.getName(),
                null
        );

        log.info("팀 초대 수락 완료 :: 팀키={}, 유저={}", team.getTeamKey(), userKey);

        return InvitationActionResponse.accepted(invitationKey, team.getTeamKey());
    }

    @Transactional
    public InvitationActionResponse rejectInvitation(Integer userKey, Long invitationKey) {
        User user = getUser(userKey);

        UserTeamHistory invitation = userTeamHistoryRepository.findById(invitationKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_INVITATION_NOT_FOUND));

        // 초대받은 사람이 맞는지 확인
        if (!invitation.getEmail().equals(user.getEmail())) {
            throw new GeneralException(ErrorStatus.TEAM_FORBIDDEN);
        }

        // 이미 처리된 초대인지 확인
        if (invitation.getActionType() != UserTeamActionType.INVITE_SENT) {
            throw new GeneralException(ErrorStatus.TEAM_INVITATION_ALREADY_PROCESSED);
        }
        Team team = invitation.getTeam();

        // 만료된 초대인지 확인
        if (invitation.isExpired()) {
            Notification notification = notificationService.getNotification(
                    UserTeamActionType.INVITE_SENT.getValue(), userKey, invitationKey);
            notification.markAsRead();
            notification.changeType(UserTeamActionType.INVITE_EXPIRED.getValue());
            return InvitationActionResponse.expired(invitationKey, team.getTeamKey());
        }


        // 취소된 초대인지 확인 (초대 이후에 취소 이력이 있는지)
        boolean wasCanceled = userTeamHistoryRepository
                .findByTeam_TeamKeyAndEmailAndActionType(team.getTeamKey(), invitation.getEmail(),
                        UserTeamActionType.INVITE_CANCELED)
                .stream()
                .anyMatch(h -> h.getCreatedAt().isAfter(invitation.getCreatedAt()));

        if (wasCanceled) {
            throw new GeneralException(ErrorStatus.TEAM_INVITATION_CANCELED);
        }

        // 거절 기록 저장
        UserTeamHistory rejectedHistory = UserTeamHistory.builder()
                .team(team)
                .actor(user)
                .target(user)
                .email(user.getEmail())
                .actionType(UserTeamActionType.INVITE_REJECTED)
                .reason("팀 초대 거절")
                .build();
        userTeamHistoryRepository.save(rejectedHistory);

        Notification notification = notificationService.getNotification(
                UserTeamActionType.INVITE_SENT.getValue(), userKey, invitationKey);
        notification.markAsRead();
        notification.changeType(UserTeamActionType.INVITE_REJECTED.getValue());
        log.info("팀 초대 거절 완료 :: 팀키={}, 유저={}", team.getTeamKey(), userKey);

        return InvitationActionResponse.rejected(invitationKey, team.getTeamKey());
    }

    @Transactional
    public void cancelInvitation(Integer userKey, Long invitationKey) {
        UserTeamHistory invitation = userTeamHistoryRepository.findById(invitationKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_INVITATION_NOT_FOUND));

        // 팀 조회 + 오너 검증
        Team team = getTeamWithOwnerCheck(invitation.getTeam().getTeamKey(), userKey);

        // 이미 처리된 초대인지 확인
        if (invitation.getActionType() != UserTeamActionType.INVITE_SENT) {
            throw new GeneralException(ErrorStatus.TEAM_INVITATION_ALREADY_PROCESSED);
        }

        User actor = getUser(userKey);

        // 취소 기록 저장
        UserTeamHistory canceledHistory = UserTeamHistory.builder()
                .team(invitation.getTeam())
                .actor(actor)
                .target(invitation.getTarget())
                .email(invitation.getEmail())
                .actionType(UserTeamActionType.INVITE_CANCELED)
                .reason("팀 초대 취소")
                .build();
        userTeamHistoryRepository.save(canceledHistory);

        Notification notification = notificationService.getNotification(
                UserTeamActionType.INVITE_SENT.getValue(), invitation.getTarget().getUserKey(), invitationKey);
        notification.markAsRead();
        notification.changeType(UserTeamActionType.INVITE_CANCELED.getValue());

        log.info("팀 초대 취소 완료 :: 팀키={}, 취소한 유저={}", invitation.getTeam().getTeamKey(), userKey);
    }

    public List<UserSearchResult> searchUsersForInvitation(Integer userKey, Integer teamKey,
            String keyword) {
        Team team = getTeamWithOwnerCheck(teamKey, userKey);

        // 키워드로 사용자 검색
        List<User> users = userRepository.searchActiveUsersByKeyword(keyword);

        // 팀 멤버 userKey 목록 조회 (N+1 방지 - 프로젝션 쿼리)
        Set<Integer> memberUserKeys = userTeamRelationRepository.findUserKeysByTeam_TeamKey(
                teamKey);

        // 대기 중인 초대 이메일 추출 (각 사용자별 가장 최신 상태 확인)
        Set<String> invitedEmails = users.stream()
                .map(User::getEmail)
                .filter(email -> {
                    // 각 이메일별 가장 최신 히스토리 조회
                    Optional<UserTeamHistory> latestHistory =
                            userTeamHistoryRepository.findFirstByTeam_TeamKeyAndEmailOrderByCreatedAtDesc(
                                    teamKey, email);

                    // 가장 최신 상태가 INVITE_SENT이면서 만료되지 않은 경우만 true
                    return latestHistory.isPresent()
                            && latestHistory.get().getActionType() == UserTeamActionType.INVITE_SENT
                            && !latestHistory.get().isExpired();
                })
                .collect(Collectors.toSet());

        // 각 사용자에 대해 상태 결정
        return users.stream()
                .map(user -> {
                    UserSearchResult.InviteStatus status;
                    if (memberUserKeys.contains(user.getUserKey())) {
                        status = UserSearchResult.InviteStatus.ALREADY_MEMBER;
                    } else if (invitedEmails.contains(user.getEmail())) {
                        status = UserSearchResult.InviteStatus.ALREADY_INVITED;
                    } else {
                        status = UserSearchResult.InviteStatus.INVITABLE;
                    }
                    return new UserSearchResult(user.getUserKey(), user.getNickname(),
                            user.getEmail(), status);
                })
                .collect(Collectors.toList());
    }

    public PendingInvitationListResponse getPendingInvitations(Integer userKey, Integer teamKey) {
        Team team = getTeamWithOwnerCheck(teamKey, userKey);

        // INVITE_SENT 상태이면서 만료되지 않은 초대 목록 조회 (actor, target fetch join으로 N+1 방지)
        List<UserTeamHistory> sentInvitations = userTeamHistoryRepository
                .findByTeam_TeamKeyAndActionTypeWithUsers(teamKey, UserTeamActionType.INVITE_SENT)
                .stream()
                .filter(h -> !h.isExpired())
                .collect(Collectors.toList());

        // 실제로 대기 중인 초대만 필터링 (이메일별 최신 이력이 INVITE_SENT인 경우만)
        List<UserTeamHistory> pendingInvitations = sentInvitations.stream()
                .filter(invitation -> {
                    // 해당 이메일의 최신 이력 조회
                    Optional<UserTeamHistory> latestHistory = userTeamHistoryRepository
                            .findFirstByTeam_TeamKeyAndEmailOrderByCreatedAtDesc(
                                    teamKey,
                                    invitation.getEmail()
                            );

                    // 최신 이력이 없거나, 최신 이력이 현재 초대가 아니면 제외
                    if (latestHistory.isEmpty()) {
                        return false;
                    }

                    UserTeamHistory latest = latestHistory.get();

                    // 최신 이력이 현재 조회된 INVITE_SENT와 동일한지 확인 (같은 레코드인지)
                    // 그리고 최신 이력의 액션 타입이 INVITE_SENT인지 확인
                    return latest.getUserTeamHistoryKey().equals(invitation.getUserTeamHistoryKey())
                            && latest.getActionType() == UserTeamActionType.INVITE_SENT;
                })
                .collect(Collectors.toList());

        // TeamInvitationResponse로 변환
        List<TeamInvitationResponse> invitationResponses = pendingInvitations.stream()
                .map(invitation -> TeamInvitationResponse.from(
                        invitation,
                        team.getName(),
                        invitation.getActor().getNickname()
                ))
                .collect(Collectors.toList());

        log.info("대기 중인 초대 목록 조회 완료 :: 팀키={}, 초대 수={}", teamKey, invitationResponses.size());

        return PendingInvitationListResponse.from(invitationResponses);
    }


    private Team getActiveTeam(Integer teamKey) {
        return teamRepository.findActiveTeamById(teamKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_NOT_FOUND));
    }

    private User getUser(Integer userKey) {
        return userRepository.findById(userKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.USER_NOT_FOUND));
    }

    private void validateTeamMembership(Integer userKey, Integer teamKey) {
        boolean isMember = userTeamRelationRepository.existsByUser_UserKeyAndTeam_TeamKey(userKey,
                teamKey);
        if (!isMember) {
            throw new GeneralException(ErrorStatus.TEAM_FORBIDDEN);
        }
    }

    private void validateTeamOwner(Team team, Integer userKey) {
        if (!team.getOwner().getUserKey().equals(userKey)) {
            throw new GeneralException(ErrorStatus.TEAM_OWNER_ONLY);
        }
    }

    private Team getTeamWithMembershipCheck(Integer teamKey, Integer userKey) {
        Team team = getActiveTeam(teamKey);
        validateTeamMembership(userKey, teamKey);
        return team;
    }

    private Team getTeamWithOwnerCheck(Integer teamKey, Integer userKey) {
        Team team = getActiveTeam(teamKey);
        validateTeamMembership(userKey, teamKey);
        validateTeamOwner(team, userKey);
        return team;
    }
}
