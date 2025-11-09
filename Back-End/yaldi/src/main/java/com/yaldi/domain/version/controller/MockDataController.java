package com.yaldi.domain.version.controller;

import com.yaldi.domain.version.dto.request.MockDataGenerateRequest;
import com.yaldi.domain.version.dto.response.MockDataGenerateResponse;
import com.yaldi.domain.version.service.MockDataGeneratorService;
import com.yaldi.global.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

@Slf4j
@RestController
@RequestMapping("/api/v1/projects")
@RequiredArgsConstructor
public class MockDataController {

    private final MockDataGeneratorService mockDataGeneratorService;

    @PostMapping("/{projectKey}/versions/{versionKey}/mock-data")
    public ResponseEntity<ApiResponse<MockDataGenerateResponse>> generateMockData(
            Authentication authentication,
            @PathVariable Long projectKey,
            @PathVariable Long versionKey,
            @Valid @RequestBody MockDataGenerateRequest request
    ) {
        Integer userKey = (Integer) authentication.getPrincipal();
        MockDataGenerateResponse response = mockDataGeneratorService.generateMockData(userKey, projectKey, versionKey, request.rowCount());

        return ResponseEntity.ok(ApiResponse.onSuccess(response));
    }
}
