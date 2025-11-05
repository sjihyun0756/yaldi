package com.yaldi.domain.team.service;

import com.yaldi.domain.project.entity.Project;
import com.yaldi.domain.project.repository.ProjectRepository;
import com.yaldi.domain.team.dto.request.CreateTeamRequest;
import com.yaldi.domain.team.dto.request.UpdateTeamNameRequest;
import com.yaldi.domain.team.dto.response.TeamListResponse;
import com.yaldi.domain.team.dto.response.TeamMemberListResponse;
import com.yaldi.domain.team.dto.response.TeamResponse;
import com.yaldi.domain.team.entity.Team;
import com.yaldi.domain.team.entity.UserTeamRelation;
import com.yaldi.domain.team.repository.TeamRepository;
import com.yaldi.domain.team.repository.UserTeamRelationRepository;
import com.yaldi.global.exception.GeneralException;
import com.yaldi.global.response.status.ErrorStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TeamService {

    private final TeamRepository teamRepository;
    private final UserTeamRelationRepository userTeamRelationRepository;
    private final ProjectRepository projectRepository;

    public TeamListResponse getUserTeams(Integer userKey, Pageable pageable) {
        Page<UserTeamRelation> userTeamRelationsPage = userTeamRelationRepository.findByUserKey(userKey, pageable);

        List<Integer> teamKeys = userTeamRelationsPage.getContent().stream()
                .map(UserTeamRelation::getTeamKey)
                .collect(Collectors.toList());

        List<Team> teams = teamRepository.findAllById(teamKeys);

        return TeamListResponse.from(userTeamRelationsPage, teams);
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

        return TeamMemberListResponse.from(userTeamRelationsPage, team);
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
        log.info("팀 탈퇴 완료 :: 팀키={}, 탈퇴한 유저={}", teamKey, userKey);
    }
}
