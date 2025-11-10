package com.yaldi.domain.version.controller;

import com.yaldi.domain.version.dto.request.MockDataGenerateRequest;
import com.yaldi.domain.version.dto.response.MockDataResponse;
import com.yaldi.domain.version.service.MockDataAsyncService;
import com.yaldi.global.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

@Tag(name = "Mock Data", description = "Mock 데이터 생성 API")
@Slf4j
@RestController
@RequestMapping("/api/v1/projects")
@RequiredArgsConstructor
public class MockDataController {

    private final MockDataAsyncService mockDataAsyncService;

    @Operation(
            summary = "Mock 데이터 생성 요청",
            description = "버전의 스키마를 기반으로 Mock 데이터를 생성합니다. 작업은 비동기로 처리되며 즉시 202 Accepted를 반환합니다"
    )
    @PostMapping("/{projectKey}/versions/{versionKey}/mock-data")
    public ResponseEntity<ApiResponse<MockDataResponse>> createMockData(
            Authentication authentication,
            @PathVariable Long projectKey,
            @PathVariable Long versionKey,
            @Valid @RequestBody MockDataGenerateRequest request
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        MockDataResponse response = mockDataAsyncService.createMockData(userKey, projectKey, versionKey, request);

        return ResponseEntity.status(HttpStatus.ACCEPTED).body(ApiResponse.onSuccess(response));
    }

    @Operation( summary = "Mock 데이터 조회", description = "Mock 데이터의 생성 상태와 다운로드 URL을 조회합니다. 1시간 유효한 Presigned URL이 반환됩니다")
    @GetMapping("/{projectKey}/versions/{versionKey}/mock-data/{mockDataKey}")
    public ResponseEntity<ApiResponse<MockDataResponse>> getMockData(
            Authentication authentication,
            @PathVariable Long projectKey,
            @PathVariable Long versionKey,
            @PathVariable Long mockDataKey
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        MockDataResponse response = mockDataAsyncService.getMockData(userKey, projectKey, versionKey, mockDataKey);

        return ResponseEntity.ok(ApiResponse.onSuccess(response));
    }
}
