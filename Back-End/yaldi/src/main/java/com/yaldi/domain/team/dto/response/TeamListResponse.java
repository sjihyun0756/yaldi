package com.yaldi.domain.team.dto.response;

import com.yaldi.domain.team.entity.Team;
import com.yaldi.domain.team.entity.UserTeamRelation;
import com.yaldi.global.response.PageMeta;
import io.swagger.v3.oas.annotations.media.Schema;
import org.springframework.data.domain.Page;

import java.util.List;
import java.util.stream.Collectors;

@Schema(description = "팀 목록 응답")
public record TeamListResponse(

        @Schema(description = "팀 목록")
        List<TeamResponse> data,

        @Schema(description = "페이지네이션 메타 정보")
        PageMeta meta
) {

    public static TeamListResponse from(Page<UserTeamRelation> userTeamRelationsPage, List<Team> teams) {
        List<TeamResponse> data = teams.stream()
                .map(TeamResponse::from)
                .collect(Collectors.toList());

        PageMeta meta = PageMeta.of(userTeamRelationsPage);
        return new TeamListResponse(data, meta);
    }
}
