package com.yaldi.domain.team.service;

import com.yaldi.domain.team.dto.response.TeamListResponse;
import com.yaldi.domain.team.entity.Team;
import com.yaldi.domain.team.entity.UserTeamRelation;
import com.yaldi.domain.team.repository.TeamRepository;
import com.yaldi.domain.team.repository.UserTeamRelationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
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

    public TeamListResponse getUserTeams(Integer userKey) {
        List<UserTeamRelation> userTeamRelations = userTeamRelationRepository.findByUserKey(userKey);

        List<Integer> teamKeys = userTeamRelations.stream()
                .map(UserTeamRelation::getTeamKey)
                .collect(Collectors.toList());

        List<Team> teams = teamRepository.findAllById(teamKeys);
        return TeamListResponse.from(teams);
    }
}
