package com.yaldi.domain.team.service;

import com.yaldi.domain.team.dto.request.CreateTeamRequest;
import com.yaldi.domain.team.dto.response.TeamListResponse;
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

    public TeamListResponse getUserTeams(Integer userKey, Pageable pageable) {
        Page<UserTeamRelation> userTeamRelationsPage = userTeamRelationRepository.findByUserKey(userKey, pageable);

        List<Integer> teamKeys = userTeamRelationsPage.getContent().stream()
                .map(UserTeamRelation::getTeamKey)
                .collect(Collectors.toList());

        List<Team> teams = teamRepository.findAllById(teamKeys);

        return TeamListResponse.from(teams, userTeamRelationsPage);
    }

    @Transactional
    public TeamResponse createTeam(Integer userKey, CreateTeamRequest request) {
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
}
