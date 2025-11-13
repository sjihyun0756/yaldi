package com.yaldi.domain.erd.controller;

import com.yaldi.domain.erd.dto.request.*;
import com.yaldi.domain.erd.dto.response.ErdColumnResponse;
import com.yaldi.domain.erd.dto.response.ErdRelationResponse;
import com.yaldi.domain.erd.dto.response.ErdResponse;
import com.yaldi.domain.erd.dto.response.ErdTableResponse;
import com.yaldi.domain.erd.dto.websocket.ErdEvent;
import com.yaldi.domain.erd.dto.websocket.ErdEventType;
import com.yaldi.domain.erd.service.ErdColumnService;
import com.yaldi.domain.erd.service.ErdRelationService;
import com.yaldi.domain.erd.service.ErdService;
import com.yaldi.domain.erd.service.ErdTableService;
import com.yaldi.global.response.ApiResponse;
import com.yaldi.infra.websocket.dto.CollaborationEvent;
import com.yaldi.infra.websocket.service.CollaborationBatchService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * ERD 관리 API
 */
@Tag(name = "ERD", description = "ERD 관리 API")
@Slf4j
@RestController
@RequestMapping("/api/v1/erd")
@RequiredArgsConstructor
public class ErdController {

    private final ErdService erdService;
    private final ErdTableService erdTableService;
    private final ErdColumnService erdColumnService;
    private final ErdRelationService erdRelationService;
    private final CollaborationBatchService collaborationBatchService;

    /**
     * 프로젝트의 전체 ERD 조회
     */
    @Operation(summary = "프로젝트 ERD 조회", description = "프로젝트의 전체 ERD 데이터를 조회합니다.")
    @GetMapping("/projects/{projectKey}")
    public ApiResponse<ErdResponse> getProjectErd(@PathVariable Long projectKey) {
        ErdResponse erd = erdService.getErdByProjectKey(projectKey);
        return ApiResponse.onSuccess(erd);
    }

    // ========== ERD Table API ==========

    /**
     * 프로젝트의 ERD 테이블 목록 조회
     */
    @Operation(summary = "ERD 테이블 목록 조회", description = "프로젝트의 ERD 테이블 목록을 조회합니다.")
    @GetMapping("/projects/{projectKey}/tables")
    public ApiResponse<List<ErdTableResponse>> getProjectTables(@PathVariable Long projectKey) {
        List<ErdTableResponse> tables = erdTableService.getTablesByProjectKey(projectKey);
        return ApiResponse.onSuccess(tables);
    }

    /**
     * ERD 테이블 단건 조회
     */
    @Operation(summary = "ERD 테이블 조회", description = "ERD 테이블 상세 정보를 조회합니다.")
    @GetMapping("/tables/{tableKey}")
    public ApiResponse<ErdTableResponse> getTable(@PathVariable Long tableKey) {
        ErdTableResponse table = erdTableService.getTableById(tableKey);
        return ApiResponse.onSuccess(table);
    }

    /**
     * ERD 테이블 생성
     */
    @Operation(summary = "ERD 테이블 생성", description = "새로운 ERD 테이블을 생성합니다.")
    @PostMapping("/tables")
    public ApiResponse<ErdTableResponse> createTable(@Valid @RequestBody ErdTableCreateRequest request) {
        ErdTableResponse table = erdTableService.createTable(request);

        // Kafka 브로드캐스트
        broadcastEvent(request.getProjectKey(), ErdEventType.TABLE_CREATE, table);

        return ApiResponse.onSuccess(table);
    }

    /**
     * ERD 테이블 수정
     */
    @Operation(summary = "ERD 테이블 수정", description = "ERD 테이블을 수정합니다.")
    @PatchMapping("/tables/{tableKey}")
    public ApiResponse<ErdTableResponse> updateTable(
            @PathVariable Long tableKey,
            @Valid @RequestBody ErdTableUpdateRequest request) {
        ErdTableResponse table = erdTableService.updateTable(tableKey, request);

        // Kafka 브로드캐스트
        broadcastEvent(erdTableService.getProjectKeyByTableKey(tableKey), ErdEventType.TABLE_UPDATE, table);

        return ApiResponse.onSuccess(table);
    }

    /**
     * ERD 테이블 삭제
     */
    @Operation(summary = "ERD 테이블 삭제", description = "ERD 테이블을 삭제합니다.")
    @DeleteMapping("/tables/{tableKey}")
    public ApiResponse<Void> deleteTable(@PathVariable Long tableKey) {
        Long projectKey = erdTableService.getProjectKeyByTableKey(tableKey);
        erdTableService.deleteTable(tableKey);

        // Kafka 브로드캐스트
        broadcastEvent(projectKey, ErdEventType.TABLE_DELETE, java.util.Map.of("tableKey", tableKey));

        return ApiResponse.onSuccess(null);
    }

    // ========== ERD Column API ==========

    /**
     * 테이블의 컬럼 목록 조회
     */
    @Operation(summary = "ERD 컬럼 목록 조회", description = "테이블의 컬럼 목록을 조회합니다.")
    @GetMapping("/tables/{tableKey}/columns")
    public ApiResponse<List<ErdColumnResponse>> getTableColumns(@PathVariable Long tableKey) {
        List<ErdColumnResponse> columns = erdColumnService.getColumnsByTableKey(tableKey);
        return ApiResponse.onSuccess(columns);
    }

    /**
     * ERD 컬럼 단건 조회
     */
    @Operation(summary = "ERD 컬럼 조회", description = "ERD 컬럼 상세 정보를 조회합니다.")
    @GetMapping("/columns/{columnKey}")
    public ApiResponse<ErdColumnResponse> getColumn(@PathVariable Long columnKey) {
        ErdColumnResponse column = erdColumnService.getColumnById(columnKey);
        return ApiResponse.onSuccess(column);
    }

    /**
     * ERD 컬럼 생성
     */
    @Operation(summary = "ERD 컬럼 생성", description = "새로운 ERD 컬럼을 생성합니다.")
    @PostMapping("/columns")
    public ApiResponse<ErdColumnResponse> createColumn(@Valid @RequestBody ErdColumnCreateRequest request) {
        ErdColumnResponse column = erdColumnService.createColumn(request);

        // Kafka 브로드캐스트
        broadcastEvent(erdTableService.getProjectKeyByTableKey(request.getTableKey()),
                      ErdEventType.COLUMN_CREATE, column);

        return ApiResponse.onSuccess(column);
    }

    /**
     * ERD 컬럼 수정
     */
    @Operation(summary = "ERD 컬럼 수정", description = "ERD 컬럼을 수정합니다.")
    @PatchMapping("/columns/{columnKey}")
    public ApiResponse<ErdColumnResponse> updateColumn(
            @PathVariable Long columnKey,
            @Valid @RequestBody ErdColumnUpdateRequest request) {
        ErdColumnResponse column = erdColumnService.updateColumn(columnKey, request);

        // Kafka 브로드캐스트
        broadcastEvent(erdColumnService.getProjectKeyByColumnKey(columnKey),
                      ErdEventType.COLUMN_UPDATE, column);

        return ApiResponse.onSuccess(column);
    }

    /**
     * ERD 컬럼 삭제
     */
    @Operation(summary = "ERD 컬럼 삭제", description = "ERD 컬럼을 삭제합니다.")
    @DeleteMapping("/columns/{columnKey}")
    public ApiResponse<Void> deleteColumn(@PathVariable Long columnKey) {
        Long projectKey = erdColumnService.getProjectKeyByColumnKey(columnKey);
        erdColumnService.deleteColumn(columnKey);

        // Kafka 브로드캐스트
        broadcastEvent(projectKey, ErdEventType.COLUMN_DELETE,
                      java.util.Map.of("columnKey", columnKey));

        return ApiResponse.onSuccess(null);
    }

    // ========== ERD Relation API ==========

    /**
     * 프로젝트의 ERD 관계 목록 조회
     */
    @Operation(summary = "ERD 관계 목록 조회", description = "프로젝트의 ERD 관계 목록을 조회합니다.")
    @GetMapping("/projects/{projectKey}/relations")
    public ApiResponse<List<ErdRelationResponse>> getProjectRelations(@PathVariable Long projectKey) {
        List<ErdRelationResponse> relations = erdRelationService.getRelationsByProjectKey(projectKey);
        return ApiResponse.onSuccess(relations);
    }

    /**
     * ERD 관계 단건 조회
     */
    @Operation(summary = "ERD 관계 조회", description = "ERD 관계 상세 정보를 조회합니다.")
    @GetMapping("/relations/{relationKey}")
    public ApiResponse<ErdRelationResponse> getRelation(@PathVariable Long relationKey) {
        ErdRelationResponse relation = erdRelationService.getRelationById(relationKey);
        return ApiResponse.onSuccess(relation);
    }

    /**
     * ERD 관계 생성
     */
    @Operation(summary = "ERD 관계 생성", description = "새로운 ERD 관계를 생성합니다.")
    @PostMapping("/relations")
    public ApiResponse<ErdRelationResponse> createRelation(@Valid @RequestBody ErdRelationCreateRequest request) {
        ErdRelationResponse relation = erdRelationService.createRelation(request);

        // Kafka 브로드캐스트
        broadcastEvent(request.getProjectKey(), ErdEventType.RELATION_CREATE, relation);

        return ApiResponse.onSuccess(relation);
    }

    /**
     * ERD 관계 수정
     */
    @Operation(summary = "ERD 관계 수정", description = "ERD 관계를 수정합니다.")
    @PatchMapping("/relations/{relationKey}")
    public ApiResponse<ErdRelationResponse> updateRelation(
            @PathVariable Long relationKey,
            @Valid @RequestBody ErdRelationUpdateRequest request) {
        ErdRelationResponse relation = erdRelationService.updateRelation(relationKey, request);

        // Kafka 브로드캐스트
        broadcastEvent(erdRelationService.getProjectKeyByRelationKey(relationKey),
                      ErdEventType.RELATION_UPDATE, relation);

        return ApiResponse.onSuccess(relation);
    }

    /**
     * ERD 관계 삭제
     */
    @Operation(summary = "ERD 관계 삭제", description = "ERD 관계를 삭제합니다.")
    @DeleteMapping("/relations/{relationKey}")
    public ApiResponse<Void> deleteRelation(@PathVariable Long relationKey) {
        Long projectKey = erdRelationService.getProjectKeyByRelationKey(relationKey);
        erdRelationService.deleteRelation(relationKey);

        // Kafka 브로드캐스트
        broadcastEvent(projectKey, ErdEventType.RELATION_DELETE,
                      java.util.Map.of("relationKey", relationKey));

        return ApiResponse.onSuccess(null);
    }

    /**
     * Kafka 브로드캐스트 헬퍼 메서드
     */
    private void broadcastEvent(Long projectKey, ErdEventType eventType, Object payload) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String sender = (authentication != null && authentication.isAuthenticated())
                ? authentication.getName() : "anonymous";

        ErdEvent erdEvent = ErdEvent.builder()
                .projectKey(projectKey)
                .sender(sender)
                .eventType(eventType)
                .payload(payload)
                .build();

        CollaborationEvent collabEvent = CollaborationEvent.builder()
                .projectId(projectKey)
                .sender(sender)
                .action("ERD_" + eventType.name())
                .payload(erdEvent)
                .build();

        collaborationBatchService.collectEvent(collabEvent);
    }
}
