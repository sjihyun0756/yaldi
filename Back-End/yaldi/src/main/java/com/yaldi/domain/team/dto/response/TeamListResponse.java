package com.yaldi.domain.team.dto.response;

import com.yaldi.domain.team.entity.Team;
import com.yaldi.global.response.PageMeta;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;
import java.util.stream.Collectors;

@Schema(description = "팀 목록 응답")
public record TeamListResponse(

        @Schema(description = "팀 목록")
        List<TeamResponse> data,

        @Schema(description = "페이지네이션 메타 정보")
        PageMeta meta
) {

    public static TeamListResponse from(List<Team> teams) {
        List<TeamResponse> data = teams.stream()
                .map(TeamResponse::from)
                .collect(Collectors.toList());

        PageMeta meta = PageMeta.of(teams.size());

        return new TeamListResponse(data, meta);
    }
}
