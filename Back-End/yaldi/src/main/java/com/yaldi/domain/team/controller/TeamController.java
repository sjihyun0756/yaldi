package com.yaldi.domain.team.controller;

import com.yaldi.domain.team.dto.response.TeamListResponse;
import com.yaldi.domain.team.service.TeamService;
import com.yaldi.global.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Team", description = "팀 관리 API")
@Slf4j
@RestController
@RequestMapping("/api/v1/teams")
@RequiredArgsConstructor
public class TeamController {

    private final TeamService teamService;

    @Operation(summary = "팀 목록 조회", description = "내가 속한 팀 목록을 조회합니다")
    @GetMapping
    public ResponseEntity<ApiResponse<TeamListResponse>> getMyTeams(
            Authentication authentication
    ) {

        Integer userKey = (Integer) authentication.getPrincipal();
        TeamListResponse teams = teamService.getUserTeams(userKey);

        return ResponseEntity.ok(ApiResponse.onSuccess(teams));
    }







}
