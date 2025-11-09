package com.yaldi.domain.datamodel.controller;

import com.yaldi.domain.datamodel.DataModelType;
import com.yaldi.domain.datamodel.dto.request.CreateDataModelRequest;
import com.yaldi.domain.datamodel.dto.request.UpdateDataModelRequest;
import com.yaldi.domain.datamodel.dto.response.DataModelDetailResponse;
import com.yaldi.domain.datamodel.dto.response.DataModelResponse;
import com.yaldi.domain.datamodel.service.DataModelService;
import com.yaldi.global.response.ApiResponse;
import com.yaldi.global.response.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

/**
 * 데이터 모델 관리 API
 */
@Tag(name = "DataModel", description = "데이터 모델 관리 API")
@Slf4j
@RestController
@RequestMapping("/api/v1/projects/{projectKey}/data-models")
@RequiredArgsConstructor
public class DataModelController {

    private final DataModelService dataModelService;

    /**
     * 데이터 모델 생성
     */
    @Operation(summary = "데이터 모델 생성", description = "ERD 테이블의 컬럼으로 Entity 또는 DTO 모델을 생성합니다.")
    @PostMapping
    public ApiResponse<DataModelResponse> createDataModel(
            Authentication authentication,
            @Parameter(description = "프로젝트 키") @PathVariable Long projectKey,
            @Valid @RequestBody CreateDataModelRequest request) {

        Integer userKey = (Integer) authentication.getPrincipal();
        DataModelResponse response = dataModelService.createDataModel(userKey, projectKey, request);

        return ApiResponse.onSuccess(response);
    }

    /**
     * 데이터 모델 목록 조회 (페이지네이션 + 타입 필터링)
     */
    @Operation(summary = "데이터 모델 목록 조회", description = "프로젝트의 데이터 모델 목록을 조회합니다. 타입으로 필터링 가능합니다.")
    @GetMapping
    public ApiResponse<PageResponse<DataModelResponse>> getDataModels(
            Authentication authentication,
            @Parameter(description = "프로젝트 키") @PathVariable Long projectKey,
            @Parameter(description = "타입 필터 (ENTITY, DTO_REQUEST, DTO_RESPONSE)") @RequestParam(required = false) DataModelType type,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {

        Integer userKey = (Integer) authentication.getPrincipal();
        Page<DataModelResponse> page = dataModelService.getDataModels(userKey, projectKey, type, pageable);

        return ApiResponse.onSuccess(PageResponse.of(page));
    }

    /**
     * 데이터 모델 상세 조회 (생성된 코드 포함)
     */
    @Operation(summary = "데이터 모델 상세 조회", description = "데이터 모델의 상세 정보와 생성된 코드를 조회합니다.")
    @GetMapping("/{modelKey}")
    public ApiResponse<DataModelDetailResponse> getDataModelDetail(
            Authentication authentication,
            @Parameter(description = "프로젝트 키") @PathVariable Long projectKey,
            @Parameter(description = "모델 키") @PathVariable Long modelKey) {

        Integer userKey = (Integer) authentication.getPrincipal();
        DataModelDetailResponse response = dataModelService.getDataModelDetail(userKey, projectKey, modelKey);

        return ApiResponse.onSuccess(response);
    }

    /**
     * 데이터 모델 수정
     */
    @Operation(summary = "데이터 모델 수정", description = "데이터 모델의 이름, 타입, 포함 컬럼을 수정합니다.")
    @PatchMapping("/{modelKey}")
    public ApiResponse<DataModelResponse> updateDataModel(
            Authentication authentication,
            @Parameter(description = "프로젝트 키") @PathVariable Long projectKey,
            @Parameter(description = "모델 키") @PathVariable Long modelKey,
            @Valid @RequestBody UpdateDataModelRequest request) {

        Integer userKey = (Integer) authentication.getPrincipal();
        DataModelResponse response = dataModelService.updateDataModel(userKey, projectKey, modelKey, request);

        return ApiResponse.onSuccess(response);
    }

    /**
     * 데이터 모델 삭제
     */
    @Operation(summary = "데이터 모델 삭제", description = "데이터 모델을 삭제합니다 (Soft Delete).")
    @DeleteMapping("/{modelKey}")
    public ApiResponse<?> deleteDataModel(
            Authentication authentication,
            @Parameter(description = "프로젝트 키") @PathVariable Long projectKey,
            @Parameter(description = "모델 키") @PathVariable Long modelKey) {

        Integer userKey = (Integer) authentication.getPrincipal();
        dataModelService.deleteDataModel(userKey, projectKey, modelKey);

        return ApiResponse.OK;
    }
}
