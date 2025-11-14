package com.yaldi.domain.search.controller;


import com.yaldi.domain.search.dto.request.SearchProjectRequest;
import com.yaldi.domain.search.dto.response.ProjectSearchResponse;
import com.yaldi.domain.search.service.VersionSearchService;
import com.yaldi.global.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name="Search", description = "검색 관리 API")
@Slf4j
@RestController
@RequestMapping("/api/v1/search")
@RequiredArgsConstructor
@Validated
public class SearchController {

    private final VersionSearchService versionSearchService;

    @Operation( summary = "프로젝트 검색", description = "Public 버전들을 검색(텍스트 + 벡터)하여 프로젝트 목록 반환")
    @GetMapping("/projects")
    public ResponseEntity<ApiResponse<List<ProjectSearchResponse>>> searchProjects(
            @ModelAttribute @Valid SearchProjectRequest request
    ) {
        log.info("프로젝트 검색 요청 - Query: {}", request.query());

        List<ProjectSearchResponse> results = versionSearchService.searchProjects(request.query());
        return ResponseEntity.ok(ApiResponse.onSuccess(results));
    }
}
