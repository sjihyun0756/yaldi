package com.yaldi.domain.team.dto.response;

import com.yaldi.domain.team.entity.Team;
import com.yaldi.domain.team.entity.UserTeamRelation;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "팀 멤버 응답")
public record TeamMemberResponse(

        @Schema(description = "유저 Key", example = "2")
        Integer userKey,

        @Schema(description = "팀 오너 여부", example = "false")
        Boolean isOwner
) {

    public static TeamMemberResponse from(UserTeamRelation userTeamRelation, Team team) {
        return new TeamMemberResponse(
                userTeamRelation.getUserKey(),
                team.getOwnedBy().equals(userTeamRelation.getUserKey())
        );
    }
}
