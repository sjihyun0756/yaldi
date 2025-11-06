package com.yaldi.domain.team.service;

import com.yaldi.domain.project.entity.Project;
import com.yaldi.domain.project.repository.ProjectRepository;
import com.yaldi.domain.team.dto.request.CreateTeamRequest;
import com.yaldi.domain.team.dto.request.InviteTeamMemberRequest;
import com.yaldi.domain.team.dto.request.UpdateTeamNameRequest;
import com.yaldi.domain.team.dto.response.InvitationActionResponse;
import com.yaldi.domain.team.dto.response.TeamInvitationResponse;
import com.yaldi.domain.team.dto.response.TeamListResponse;
import com.yaldi.domain.team.dto.response.TeamMemberListResponse;
import com.yaldi.domain.team.dto.response.TeamResponse;
import com.yaldi.domain.team.dto.response.UserSearchResult;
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
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Optional;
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

    public TeamListResponse getUserTeams(Integer userKey, Pageable pageable) {
        Page<UserTeamRelation> userTeamRelationsPage = userTeamRelationRepository.findByUserKey(userKey, pageable);

        List<Integer> teamKeys = userTeamRelationsPage.getContent().stream()
                .map(UserTeamRelation::getTeamKey)
                .collect(Collectors.toList());

        List<Team> teams = teamRepository.findActiveTeamsByIds(teamKeys);
        return TeamListResponse.from(userTeamRelationsPage, teams);
    }

    public List<TeamResponse> getOwnedTeams(Integer userKey) {
        List<Team> ownedTeams = teamRepository.findByOwnedBy(userKey);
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

        Team team = Team.builder()
                .ownedBy(userKey)
                .name(request.name())
                .build();

        Team savedTeam = teamRepository.save(team);

        // 팀 생성자는 바로 팀 멤버로 추가
        UserTeamRelation relation = UserTeamRelation.builder()
                .userKey(userKey)
                .teamKey(savedTeam.getTeamKey())
                .build();

        userTeamRelationRepository.save(relation);
        log.info("팀생성:: 팀키={}, 팀명={}, 오너={}", savedTeam.getTeamKey(), savedTeam.getName(), savedTeam.getOwnedBy());

        return TeamResponse.from(savedTeam);
    }

    public TeamResponse getTeamDetail(Integer userKey, Integer teamKey) {
        Team team = teamRepository.findActiveTeamById(teamKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_NOT_FOUND));

        boolean isMember = userTeamRelationRepository.existsByUserKeyAndTeamKey(userKey, teamKey);
        if (!isMember) throw new GeneralException(ErrorStatus.TEAM_FORBIDDEN);
        return TeamResponse.from(team);
    }

    @Transactional
    public TeamResponse updateTeamName(Integer userKey, Integer teamKey, UpdateTeamNameRequest request) {
        Team team = teamRepository.findActiveTeamById(teamKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_NOT_FOUND));

        boolean isMember = userTeamRelationRepository.existsByUserKeyAndTeamKey(userKey, teamKey);
        if (!isMember) throw new GeneralException(ErrorStatus.TEAM_FORBIDDEN);

        if (!team.getOwnedBy().equals(userKey)) throw new GeneralException(ErrorStatus.TEAM_OWNER_ONLY);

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
        Team team = teamRepository.findActiveTeamById(teamKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_NOT_FOUND));

        if (!team.getOwnedBy().equals(userKey)) {
            throw new GeneralException(ErrorStatus.TEAM_OWNER_ONLY);
        }

        //팀 프로젝트 삭제
        List<Project> projects = projectRepository.findByTeamKey(teamKey);
        projects.forEach(Project::softDelete);

        // 팀 멤버 관계 삭제
        userTeamRelationRepository.deleteByTeamKey(teamKey);

        //팀 삭제
        team.softDelete();

        log.info("팀 삭제 완료 :: 팀키={}, 팀명={}, 삭제된 프로젝트 수={}",
                team.getTeamKey(), team.getName(), projects.size());
    }

    public TeamMemberListResponse getTeamMembers(Integer userKey, Integer teamKey, Pageable pageable) {
        Team team = teamRepository.findActiveTeamById(teamKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_NOT_FOUND));

        boolean isMember = userTeamRelationRepository.existsByUserKeyAndTeamKey(userKey, teamKey);
        if (!isMember) throw new GeneralException(ErrorStatus.TEAM_FORBIDDEN);

        Page<UserTeamRelation> userTeamRelationsPage = userTeamRelationRepository.findByTeamKey(teamKey, pageable);

        // 멤버들의 User 정보 조회
        List<Integer> userKeys = userTeamRelationsPage.getContent().stream()
                .map(UserTeamRelation::getUserKey)
                .collect(Collectors.toList());

        Map<Integer, User> userMap = userRepository.findAllById(userKeys).stream()
                .collect(Collectors.toMap(User::getUserKey, user -> user));

        return TeamMemberListResponse.from(userTeamRelationsPage, team, userMap);
    }

    @Transactional
    public void expelTeamMember(Integer userKey, Integer teamKey, Integer targetUserKey) {
        Team team = teamRepository.findActiveTeamById(teamKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_NOT_FOUND));

        boolean isRequesterMember = userTeamRelationRepository.existsByUserKeyAndTeamKey(userKey, teamKey);
        if (!isRequesterMember) throw new GeneralException(ErrorStatus.TEAM_FORBIDDEN);

        if (!team.getOwnedBy().equals(userKey)) throw new GeneralException(ErrorStatus.TEAM_OWNER_ONLY);

        if (userKey.equals(targetUserKey)) throw new GeneralException(ErrorStatus.TEAM_OWNER_CANNOT_LEAVE);

        UserTeamRelation targetRelation = userTeamRelationRepository.findByUserKeyAndTeamKey(targetUserKey, teamKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_MEMBER_NOT_FOUND));

        userTeamRelationRepository.delete(targetRelation);

        // 방출 이력 저장
        User targetUser = userRepository.findById(targetUserKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.USER_NOT_FOUND));

        UserTeamHistory expulsionHistory = UserTeamHistory.builder()
                .teamKey(teamKey)
                .actorKey(userKey.longValue())
                .targetKey(targetUserKey.longValue())
                .email(targetUser.getEmail())
                .actionType(UserTeamActionType.MEMBER_EXPULSION)
                .reason("팀 오너에 의한 방출")
                .build();
        userTeamHistoryRepository.save(expulsionHistory);

        log.info("팀 멤버 방출 완료 :: 팀키={}, 방출된 유저={}, 방출한 유저={}", teamKey, targetUserKey, userKey);
    }

    @Transactional
    public void leaveTeam(Integer userKey, Integer teamKey) {
        Team team = teamRepository.findActiveTeamById(teamKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_NOT_FOUND));

        UserTeamRelation userRelation = userTeamRelationRepository.findByUserKeyAndTeamKey(userKey, teamKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_MEMBER_NOT_FOUND));

        if (team.getOwnedBy().equals(userKey)) {
            throw new GeneralException(ErrorStatus.TEAM_OWNER_CANNOT_LEAVE);
        }

        userTeamRelationRepository.delete(userRelation);

        // 팀 나가기 이력 저장
        User user = userRepository.findById(userKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.USER_NOT_FOUND));

        UserTeamHistory exitHistory = UserTeamHistory.builder()
                .teamKey(teamKey)
                .actorKey(userKey.longValue())
                .targetKey(userKey.longValue())
                .email(user.getEmail())
                .actionType(UserTeamActionType.MEMBER_EXITED)
                .reason("팀 나가기")
                .build();
        userTeamHistoryRepository.save(exitHistory);

        log.info("팀 탈퇴 완료 :: 팀키={}, 탈퇴한 유저={}", teamKey, userKey);
    }

    @Transactional
    public TeamResponse transferOwnership(Integer userKey, Integer teamKey, Integer newOwnerUserKey) {
        Team team = teamRepository.findActiveTeamById(teamKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_NOT_FOUND));

        boolean isRequesterMember = userTeamRelationRepository.existsByUserKeyAndTeamKey(userKey, teamKey);
        if (!isRequesterMember) throw new GeneralException(ErrorStatus.TEAM_FORBIDDEN);

        if(!team.getOwnedBy().equals(userKey)) throw new GeneralException(ErrorStatus.TEAM_OWNER_ONLY);

        if (userKey.equals(newOwnerUserKey)) throw new GeneralException(ErrorStatus.BAD_REQUEST);

        boolean isNewOwnerMember = userTeamRelationRepository.existsByUserKeyAndTeamKey(newOwnerUserKey, teamKey);
        if (!isNewOwnerMember) throw new GeneralException(ErrorStatus.TEAM_MEMBER_NOT_FOUND);

        User newOwner = userRepository.findById(newOwnerUserKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.USER_NOT_FOUND));

        team.updateOwner(newOwnerUserKey);

        // 오너 변경 이력 저장
        UserTeamHistory ownerChangeHistory = UserTeamHistory.builder()
                .teamKey(teamKey)
                .actorKey(userKey.longValue())
                .targetKey(newOwnerUserKey.longValue())
                .email(newOwner.getEmail())
                .actionType(UserTeamActionType.OWNER_CHANGED)
                .reason("팀 오너 양도")
                .build();
        userTeamHistoryRepository.save(ownerChangeHistory);

        log.info("팀 오너 변경 완료 :: 팀키={}, 이전 오너={}, 새 오너={}", teamKey, userKey, newOwnerUserKey);
        return TeamResponse.from(team);
    }

    @Transactional
    public TeamInvitationResponse inviteTeamMember(Integer userKey, Integer teamKey, InviteTeamMemberRequest request) {
        Team team = teamRepository.findActiveTeamById(teamKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_NOT_FOUND));

        // 팀 오너만 초대 가능
        if (!team.getOwnedBy().equals(userKey)) {
            throw new GeneralException(ErrorStatus.TEAM_OWNER_ONLY);
        }

        // 초대할 사용자 찾기 (userKey로)
        User invitedUser = userRepository.findById(request.targetUserKey())
                .orElseThrow(() -> new GeneralException(ErrorStatus.USER_NOT_FOUND));

        // 자기 자신 초대 방지
        if (invitedUser.getUserKey().equals(userKey)) {
            throw new GeneralException(ErrorStatus.TEAM_CANNOT_INVITE_SELF);
        }

        // 이미 팀 멤버인지 확인
        boolean isAlreadyMember = userTeamRelationRepository.existsByUserKeyAndTeamKey(
                invitedUser.getUserKey(), teamKey);
        if (isAlreadyMember) throw new GeneralException(ErrorStatus.TEAM_DUPLICATE_MEMBER);

        // 이미 대기 중인 초대가 있는지 확인 - 만료되지 않은 것만
        Optional<UserTeamHistory> pendingInvitation = userTeamHistoryRepository
                .findByTeamKeyAndEmailAndActionType(teamKey, invitedUser.getEmail(), UserTeamActionType.INVITE_SENT);
        if (pendingInvitation.isPresent() && !pendingInvitation.get().isExpired()) {
            throw new GeneralException(ErrorStatus.TEAM_INVITATION_ALREADY_EXISTS);
        }

        // 초대 기록 저장
        UserTeamHistory invitation = UserTeamHistory.builder()
                .teamKey(teamKey)
                .actorKey(userKey.longValue())
                .targetKey(invitedUser.getUserKey().longValue())
                .email(invitedUser.getEmail())
                .actionType(UserTeamActionType.INVITE_SENT)
                .reason("팀 초대 전송")
                .build();

        UserTeamHistory savedInvitation = userTeamHistoryRepository.save(invitation);

        // 초대 이메일 발송 (실패해도 초대는 저장됨)
        User inviter = userRepository.findById(userKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.USER_NOT_FOUND));

        try {
            mailService.sendTeamInvitation(invitedUser.getEmail(), team.getName(), inviter.getNickname());
            log.info("팀 초대 이메일 발송 완료 :: 팀키={}, 초대자={}, 피초대자={}", teamKey, userKey, invitedUser.getUserKey());
        } catch (Exception e) {
            log.warn("팀 초대 이메일 발송 실패 (초대는 저장됨) :: 팀키={}, 초대자={}, 피초대자={}, 에러={}",
                    teamKey, userKey, invitedUser.getUserKey(), e.getMessage());
        }

        log.info("팀 초대 완료 :: 팀키={}, 초대자={}, 피초대자={}", teamKey, userKey, invitedUser.getUserKey());

        return TeamInvitationResponse.from(savedInvitation, team.getName(), inviter.getNickname());
    }

    @Transactional
    public InvitationActionResponse acceptInvitation(Integer userKey, Long invitationKey) {
        User user = userRepository.findById(userKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.USER_NOT_FOUND));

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

        // 만료된 초대인지 확인
        if (invitation.isExpired()) {
            throw new GeneralException(ErrorStatus.TEAM_INVITATION_EXPIRED);
        }

        Team team = teamRepository.findActiveTeamById(invitation.getTeamKey())
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_NOT_FOUND));

        // 이미 팀 멤버인지 확인
        boolean isAlreadyMember = userTeamRelationRepository.existsByUserKeyAndTeamKey(userKey, team.getTeamKey());
        if (isAlreadyMember) {
            throw new GeneralException(ErrorStatus.TEAM_DUPLICATE_MEMBER);
        }

        // 팀 멤버로 추가
        UserTeamRelation relation = UserTeamRelation.builder()
                .userKey(userKey)
                .teamKey(team.getTeamKey())
                .build();
        userTeamRelationRepository.save(relation);

        // 수락 기록 저장
        UserTeamHistory acceptedHistory = UserTeamHistory.builder()
                .teamKey(team.getTeamKey())
                .actorKey(userKey.longValue())
                .targetKey(userKey.longValue())
                .email(user.getEmail())
                .actionType(UserTeamActionType.INVITE_ACCEPTED)
                .reason("팀 초대 수락")
                .build();
        userTeamHistoryRepository.save(acceptedHistory);

        log.info("팀 초대 수락 완료 :: 팀키={}, 유저={}", team.getTeamKey(), userKey);

        return InvitationActionResponse.accepted(invitationKey, team.getTeamKey());
    }

    @Transactional
    public InvitationActionResponse rejectInvitation(Integer userKey, Long invitationKey) {
        User user = userRepository.findById(userKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.USER_NOT_FOUND));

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

        // 만료된 초대인지 확인
        if (invitation.isExpired()) {
            throw new GeneralException(ErrorStatus.TEAM_INVITATION_EXPIRED);
        }

        // 거절 기록 저장
        UserTeamHistory rejectedHistory = UserTeamHistory.builder()
                .teamKey(invitation.getTeamKey())
                .actorKey(userKey.longValue())
                .targetKey(userKey.longValue())
                .email(user.getEmail())
                .actionType(UserTeamActionType.INVITE_REJECTED)
                .reason("팀 초대 거절")
                .build();
        userTeamHistoryRepository.save(rejectedHistory);

        log.info("팀 초대 거절 완료 :: 팀키={}, 유저={}", invitation.getTeamKey(), userKey);

        return InvitationActionResponse.rejected(invitationKey, invitation.getTeamKey());
    }

    @Transactional
    public void cancelInvitation(Integer userKey, Long invitationKey) {
        UserTeamHistory invitation = userTeamHistoryRepository.findById(invitationKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_INVITATION_NOT_FOUND));

        Team team = teamRepository.findActiveTeamById(invitation.getTeamKey())
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_NOT_FOUND));

        if (!team.getOwnedBy().equals(userKey)) {
            throw new GeneralException(ErrorStatus.TEAM_OWNER_ONLY);
        }

        // 이미 처리된 초대인지 확인
        if (invitation.getActionType() != UserTeamActionType.INVITE_SENT) {
            throw new GeneralException(ErrorStatus.TEAM_INVITATION_ALREADY_PROCESSED);
        }

        // 취소 기록 저장
        UserTeamHistory canceledHistory = UserTeamHistory.builder()
                .teamKey(invitation.getTeamKey())
                .actorKey(userKey.longValue())
                .targetKey(invitation.getTargetKey())
                .email(invitation.getEmail())
                .actionType(UserTeamActionType.INVITE_CANCELED)
                .reason("팀 초대 취소")
                .build();
        userTeamHistoryRepository.save(canceledHistory);

        log.info("팀 초대 취소 완료 :: 팀키={}, 취소한 유저={}", invitation.getTeamKey(), userKey);
    }

    public List<UserSearchResult> searchUsersForInvitation(Integer userKey, Integer teamKey, String keyword) {
        // 팀 존재 확인
        Team team = teamRepository.findActiveTeamById(teamKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.TEAM_NOT_FOUND));

        if (!team.getOwnedBy().equals(userKey)) throw new GeneralException(ErrorStatus.TEAM_OWNER_ONLY);

        // 키워드로 사용자 검색
        List<User> users = userRepository.searchActiveUsersByKeyword(keyword);

        // 팀 멤버 조회
        List<Integer> memberUserKeys = userTeamRelationRepository.findByTeamKey(teamKey).stream()
                .map(UserTeamRelation::getUserKey)
                .collect(Collectors.toList());

        // 대기 중인 초대 조회 (INVITE_SENT)
        List<String> invitedEmails = userTeamHistoryRepository.findByTeamKeyAndActionType(teamKey, UserTeamActionType.INVITE_SENT)
                .stream()
                .filter(h -> !h.isExpired())
                .map(UserTeamHistory::getEmail)
                .collect(Collectors.toList());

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
                    return new UserSearchResult(user.getUserKey(), user.getNickname(), user.getEmail(), status);
                })
                .collect(Collectors.toList());
    }
}
