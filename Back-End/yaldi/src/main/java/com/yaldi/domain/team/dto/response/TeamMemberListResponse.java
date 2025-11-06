package com.yaldi.domain.team.dto.response;

import com.yaldi.domain.team.entity.Team;
import com.yaldi.domain.team.entity.UserTeamRelation;
import com.yaldi.domain.user.entity.User;
import com.yaldi.global.response.PageMeta;
import io.swagger.v3.oas.annotations.media.Schema;
import org.springframework.data.domain.Page;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Schema(description = "팀 멤버 목록 응답")
public record TeamMemberListResponse (

        @Schema(description = "팀 멤버 목록")
        List<TeamMemberResponse> data,

        @Schema(description = "페이지네이션 메타 정보")
        PageMeta meta

) {

    public static TeamMemberListResponse from(Page<UserTeamRelation> userTeamRelationsPage, Team team, Map<Integer, User> userMap) {
        List<TeamMemberResponse> data = userTeamRelationsPage.getContent().stream()
                .map(relation -> {
                    User user = userMap.get(relation.getUser().getUserKey());
                    return TeamMemberResponse.from(relation, team, user);
                })
                .collect(Collectors.toList());

        PageMeta meta = PageMeta.of(userTeamRelationsPage);
        return new TeamMemberListResponse(data, meta);
    }

}
