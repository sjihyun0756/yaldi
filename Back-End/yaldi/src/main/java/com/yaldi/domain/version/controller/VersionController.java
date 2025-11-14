package com.yaldi.domain.version.controller;

import com.yaldi.domain.version.dto.request.CreateVersionRequest;
import com.yaldi.domain.version.dto.request.UpdateVersionRequest;
import com.yaldi.domain.version.dto.request.UpdateVersionVisibilityRequest;
import com.yaldi.domain.version.dto.response.VersionListResponse;
import com.yaldi.domain.version.dto.response.VersionResponse;
import com.yaldi.domain.version.dto.response.compare.VersionCompareResponse;
import com.yaldi.domain.version.service.VersionService;
import com.yaldi.domain.version.service.VersionCompareService;
import com.yaldi.global.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Version", description = "버전 관리 API")
@Slf4j
@RestController
@RequestMapping("/api/v1/projects/{projectKey}/versions")
@RequiredArgsConstructor
@Validated
public class VersionController {

    private final VersionService versionService;
    private final VersionCompareService versionCompareService;

    @Operation(summary = "버전 생성", description = "프로젝트에 새로운 버전을 생성합니다")
    @PostMapping
    public ResponseEntity<ApiResponse<VersionResponse>> createVersion(
            Authentication authentication,
            @Parameter(description = "프로젝트 ID", required = true)
            @PathVariable @Min(value = 1, message = "프로젝트 ID는 1 이상이어야 합니다") Long projectKey,
            @Valid @RequestBody CreateVersionRequest request
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        VersionResponse response = versionService.createVersion(userKey, projectKey, request);
        return ResponseEntity.ok(ApiResponse.onSuccess(response));
    }

    @Operation(summary = "버전 목록 조회", description = "프로젝트의 모든 버전을 조회합니다 (간단한 정보만, 최신순)")
    @GetMapping
    public ResponseEntity<ApiResponse<List<VersionListResponse>>> getVersions(
            Authentication authentication,
            @Parameter(description = "프로젝트 ID", required = true)
            @PathVariable @Min(value = 1, message = "프로젝트 ID는 1 이상이어야 합니다") Long projectKey
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        List<VersionListResponse> response = versionService.getVersions(userKey, projectKey);
        return ResponseEntity.ok(ApiResponse.onSuccess(response));
    }

    @Operation(summary = "버전 상세 조회", description = "특정 버전의 상세 정보를 조회합니다")
    @GetMapping("/{versionKey}")
    public ResponseEntity<ApiResponse<VersionResponse>> getVersion(
            Authentication authentication,
            @Parameter(description = "프로젝트 ID", required = true)
            @PathVariable @Min(value = 1, message = "프로젝트 ID는 1 이상이어야 합니다") Long projectKey,
            @Parameter(description = "버전 ID", required = true)
            @PathVariable @Min(value = 1, message = "버전 ID는 1 이상이어야 합니다") Long versionKey
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        VersionResponse response = versionService.getVersion(userKey, projectKey, versionKey);
        return ResponseEntity.ok(ApiResponse.onSuccess(response));
    }

    @Operation(summary = "버전 수정", description = "버전의 이름과 설명을 수정합니다")
    @PatchMapping("/{versionKey}")
    public ResponseEntity<ApiResponse<VersionResponse>> updateVersion(
            Authentication authentication,
            @Parameter(description = "프로젝트 ID", required = true)
            @PathVariable @Min(value = 1, message = "프로젝트 ID는 1 이상이어야 합니다") Long projectKey,
            @Parameter(description = "버전 ID", required = true)
            @PathVariable @Min(value = 1, message = "버전 ID는 1 이상이어야 합니다") Long versionKey,
            @Valid @RequestBody UpdateVersionRequest request
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        VersionResponse response = versionService.updateVersion(userKey, projectKey, versionKey, request);
        return ResponseEntity.ok(ApiResponse.onSuccess(response));
    }

    @Operation(summary = "버전 공개 여부 수정", description = "버전의 공개 여부를 변경합니다 (Public/Private 토글)")
    @PatchMapping("/{versionKey}/visibility")
    public ResponseEntity<ApiResponse<VersionResponse>> updateVisibility(
            Authentication authentication,
            @Parameter(description = "프로젝트 ID", required = true)
            @PathVariable @Min(value = 1, message = "프로젝트 ID는 1 이상이어야 합니다") Long projectKey,
            @Parameter(description = "버전 ID", required = true)
            @PathVariable @Min(value = 1, message = "버전 ID는 1 이상이어야 합니다") Long versionKey,
            @Valid @RequestBody UpdateVersionVisibilityRequest request
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        VersionResponse response = versionService.updateVisibility(userKey, projectKey, versionKey, request);
        return ResponseEntity.ok(ApiResponse.onSuccess(response));
    }

    @Operation(summary = "버전 Diff 비교 조회", description = "현재 버전과 이전 버전의 diff 비교를 조회합니다")
    @GetMapping("/{versionKey}/compare")
    public ResponseEntity<ApiResponse<VersionCompareResponse>> compareVersion(
            Authentication authentication,
            @Parameter(description = "프로젝트 ID", required = true)
            @PathVariable @Min(value = 1, message = "프로젝트 ID는 1 이상이어야 합니다") Long projectKey,
            @Parameter(description = "버전 ID", required = true)
            @PathVariable @Min(value = 1, message = "버전 ID는 1 이상이어야 합니다") Long versionKey
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        VersionCompareResponse response = versionCompareService.compareVersion(userKey, projectKey, versionKey);
        return ResponseEntity.ok(ApiResponse.onSuccess(response));
    }

}
