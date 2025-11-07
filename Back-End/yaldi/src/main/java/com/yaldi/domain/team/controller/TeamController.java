package com.yaldi.domain.team.controller;

import com.yaldi.domain.team.dto.request.CreateTeamRequest;
import com.yaldi.domain.team.dto.request.InviteTeamMemberRequest;
import com.yaldi.domain.team.dto.request.UpdateTeamNameRequest;
import com.yaldi.domain.team.dto.request.UpdateTeamOwnerRequest;
import com.yaldi.domain.team.dto.response.InvitationActionResponse;
import com.yaldi.domain.team.dto.response.PendingInvitationListResponse;
import com.yaldi.domain.team.dto.response.TeamInvitationResponse;
import com.yaldi.domain.team.dto.response.TeamListResponse;
import com.yaldi.domain.team.dto.response.TeamMemberListResponse;
import com.yaldi.domain.team.dto.response.TeamResponse;
import com.yaldi.domain.team.dto.response.UserSearchResult;
import com.yaldi.domain.team.service.TeamService;
import com.yaldi.global.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Team", description = "팀 관리 API")
@Slf4j
@RestController
@RequestMapping("/api/v1/teams")
@RequiredArgsConstructor
public class TeamController {

    private final TeamService teamService;

    @Operation(summary = "팀 목록 조회", description = "사용자(me)가 속한 팀 목록을 조회합니다")
    @GetMapping
    public ResponseEntity<ApiResponse<TeamListResponse>> getMyTeams(
            Authentication authentication,
            @Parameter(description = "페이지 번호 (0부터 시작)", example = "0")
            @PageableDefault(size = 15) Pageable pageable
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        TeamListResponse teams = teamService.getUserTeams(userKey, pageable);
        return ResponseEntity.ok(ApiResponse.onSuccess(teams));
    }

    @Operation(summary = "오너인 팀 목록 조회", description = "사용자(me)가 오너인 팀 목록을 조회합니다")
    @GetMapping("/owned")
    public ResponseEntity<ApiResponse<List<TeamResponse>>> getOwnedTeams(
            Authentication authentication
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        List<TeamResponse> ownedTeams = teamService.getOwnedTeams(userKey);

        return ResponseEntity.ok(ApiResponse.onSuccess(ownedTeams));
    }

    @Operation(summary = "팀 생성", description = "새로운 팀을 생성합니다. 생성자(팀오너)는 자동으로 팀 멤버로 추가됩니다")
    @PostMapping
    public ResponseEntity<ApiResponse<TeamResponse>> createTeam(
            Authentication authentication,
            @Valid @RequestBody CreateTeamRequest request
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        TeamResponse team = teamService.createTeam(userKey, request);

        return ResponseEntity.ok(ApiResponse.onSuccess(team));
    }

    @Operation(summary = "팀 상세 정보 조회", description = "특정 팀의 상세 정보를 조회합니다")
    @GetMapping("/{teamKey}")
    public ResponseEntity<ApiResponse<TeamResponse>> getTeamDetail(
            Authentication authentication,
            @Parameter(description = "팀 Key", example = "1")
            @PathVariable Integer teamKey
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        TeamResponse team = teamService.getTeamDetail(userKey, teamKey);

        return ResponseEntity.ok(ApiResponse.onSuccess(team));
    }

    @Operation(summary = "팀 정보 수정", description = "팀의 정보를 수정합니다(팀명)")
    @PatchMapping("/{teamKey}")
    public ResponseEntity<ApiResponse<TeamResponse>> updateTeamName(
            Authentication authentication,
            @Parameter(description = "팀 Key", example = "1")
            @PathVariable Integer teamKey,
            @Valid @RequestBody UpdateTeamNameRequest request
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        TeamResponse team = teamService.updateTeamName(userKey, teamKey, request);

        return ResponseEntity.ok(ApiResponse.onSuccess(team));
    }

    @Operation(summary = "팀 삭제", description = "팀을 삭제합니다(soft delete). 팀 오너만 삭제할 수 있습니다")
    @DeleteMapping("/{teamKey}")
    public ResponseEntity<ApiResponse<String>> deleteTeam(
            Authentication authentication,
            @Parameter(description = "팀 Key", example = "1")
            @PathVariable Integer teamKey
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        teamService.deleteTeam(userKey, teamKey);

        return ResponseEntity.ok(ApiResponse.onSuccess("팀 삭제가 완료되었습니다"));
    }

    @Operation(summary = "팀 멤버 조회", description = "팀 멤버를 조회합니다")
    @GetMapping("/{teamKey}/members")
    public ResponseEntity<ApiResponse<TeamMemberListResponse>> getTeamMembers(
            Authentication authentication,
            @Parameter(description = "팀 Key", example = "1")
            @PathVariable Integer teamKey,
            @Parameter(description = "페이지 번호(0부터 시작)", example = "0")
            @PageableDefault(size = 15) Pageable pageable
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        TeamMemberListResponse teamMembers = teamService.getTeamMembers(userKey, teamKey, pageable);

        return ResponseEntity.ok(ApiResponse.onSuccess(teamMembers));
    }

    @Operation(summary = "팀 멤버 방출", description = "팀 멤버를 방출합니다(오너 권한)")
    @DeleteMapping("/{teamKey}/members/{targetUserKey}")
    public ResponseEntity<ApiResponse<String>> expelTeamMember(
            Authentication authentication,
            @Parameter(description = "팀 Key", example = "1")
            @PathVariable Integer teamKey,
            @Parameter(description = "방출할 유저 Key", example = "2")
            @PathVariable Integer targetUserKey
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        teamService.expelTeamMember(userKey, teamKey, targetUserKey);

        return ResponseEntity.ok(ApiResponse.onSuccess("팀 멤버 방출이 완료되었습니다"));
    }

    @Operation(summary = "팀 자진 탈퇴(나가기)", description = "팀에서 탈퇴합니다(자진)")
    @DeleteMapping("/{teamKey}/members/me")
    public ResponseEntity<ApiResponse<String>> leaveTeam(
            Authentication authentication,
            @Parameter(description = "팀 Key", example = "1")
            @PathVariable Integer teamKey
    ){
        Integer userKey = (Integer) authentication.getPrincipal();
        teamService.leaveTeam(userKey, teamKey);

        return ResponseEntity.ok(ApiResponse.onSuccess("팀 나가기가 완료되었습니다"));
    }

    @Operation(summary = "팀 오너 양도", description = "팀 오너 권한을 다른 멤버에게 양도합니다 (오너 권한 필요)")
    @PatchMapping("/{teamKey}/owner")
    public ResponseEntity<ApiResponse<TeamResponse>> transferOwnership(
            Authentication authentication,
            @Parameter(description = "팀 Key", example = "1")
            @PathVariable Integer teamKey,
            @Valid @RequestBody UpdateTeamOwnerRequest request
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        TeamResponse team = teamService.transferOwnership(userKey, teamKey, request.newOwnerUserKey());

        return ResponseEntity.ok(ApiResponse.onSuccess(team));
    }

    @Operation(summary = "팀 초대용 사용자 검색", description = "닉네임 또는 이메일로 사용자를 검색합니다. 각 사용자의 초대 가능 여부가 함께 반환됩니다")
    @GetMapping("/{teamKey}/invite/search")
    public ResponseEntity<ApiResponse<List<UserSearchResult>>> searchUsersForInvitation(
            Authentication authentication,
            @Parameter(description = "팀 Key", example = "1")
            @PathVariable Integer teamKey,
            @Parameter(description = "검색 키워드 (닉네임 또는 이메일)", example = "yal")
            @RequestParam String keyword
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        List<UserSearchResult> results = teamService.searchUsersForInvitation(userKey, teamKey, keyword);

        return ResponseEntity.ok(ApiResponse.onSuccess(results));
    }

    @Operation(summary = "팀 멤버 초대", description = "이메일 또는 닉네임으로 팀에 멤버를 초대합니다. 초대 이메일이 발송됩니다")
    @PostMapping("/{teamKey}/invite")
    public ResponseEntity<ApiResponse<TeamInvitationResponse>> inviteTeamMember(
            Authentication authentication,
            @Parameter(description = "팀 Key", example = "1")
            @PathVariable Integer teamKey,
            @Valid @RequestBody InviteTeamMemberRequest request
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        TeamInvitationResponse invitation = teamService.inviteTeamMember(userKey, teamKey, request);

        return ResponseEntity.ok(ApiResponse.onSuccess(invitation));
    }

    @Operation(summary = "팀 초대 수락", description = "받은 팀 초대를 수락하고 팀 멤버로 추가됩니다")
    @PostMapping("/invitations/{invitationKey}/accept")
    public ResponseEntity<ApiResponse<InvitationActionResponse>> acceptInvitation(
            Authentication authentication,
            @Parameter(description = "초대 Key", example = "1")
            @PathVariable Long invitationKey
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        InvitationActionResponse response = teamService.acceptInvitation(userKey, invitationKey);

        return ResponseEntity.ok(ApiResponse.onSuccess(response));
    }

    @Operation(summary = "팀 초대 거절", description = "받은 팀 초대를 거절합니다")
    @PostMapping("/invitations/{invitationKey}/reject")
    public ResponseEntity<ApiResponse<InvitationActionResponse>> rejectInvitation(
            Authentication authentication,
            @Parameter(description = "초대 Key", example = "1")
            @PathVariable Long invitationKey
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        InvitationActionResponse response = teamService.rejectInvitation(userKey, invitationKey);

        return ResponseEntity.ok(ApiResponse.onSuccess(response));
    }

    @Operation(summary = "팀 초대 취소", description = "보낸 팀 초대를 취소합니다. 초대한 사람 또는 팀 오너만 가능합니다")
    @DeleteMapping("/invitations/{invitationKey}")
    public ResponseEntity<ApiResponse<String>> cancelInvitation(
            Authentication authentication,
            @Parameter(description = "초대 Key", example = "1")
            @PathVariable Long invitationKey
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        teamService.cancelInvitation(userKey, invitationKey);

        return ResponseEntity.ok(ApiResponse.onSuccess("팀 초대가 취소되었습니다"));
    }

    @Operation(summary = "팀 초대 상태인 유저 목록 조회", description = "팀 초대를 보냈지만 아직 수락하지 않은 대기 중인 초대 목록을 조회합니다. 팀 오너만 조회 가능합니다")
    @GetMapping("/{teamKey}/invitations/pending")
    public ResponseEntity<ApiResponse<PendingInvitationListResponse>> getPendingInvitations(
            Authentication authentication,
            @Parameter(description = "팀 Key", example = "1")
            @PathVariable Integer teamKey
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        PendingInvitationListResponse response = teamService.getPendingInvitations(userKey, teamKey);

        return ResponseEntity.ok(ApiResponse.onSuccess(response));
    }
}
