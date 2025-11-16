package com.yaldi.domain.erd.service;

import com.yaldi.domain.erd.dto.request.ErdColumnCreateRequest;
import com.yaldi.domain.erd.dto.response.ErdColumnResponse;
import com.yaldi.domain.erd.dto.request.ErdColumnUpdateRequest;
import com.yaldi.domain.erd.entity.ErdColumn;
import com.yaldi.domain.erd.repository.ErdColumnRepository;
import com.yaldi.global.exception.GeneralException;
import com.yaldi.global.response.status.ErrorStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * ERD 컬럼 서비스
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ErdColumnService {

    private final ErdColumnRepository erdColumnRepository;
    private final ErdTableService erdTableService;

    /**
     * 테이블의 컬럼 목록 조회
     */
    public List<ErdColumnResponse> getColumnsByTableKey(Long tableKey) {
        return erdColumnRepository.findByTableKey(tableKey).stream()
                .map(ErdColumnResponse::from)
                .collect(Collectors.toList());
    }

    /**
     * 프로젝트의 모든 컬럼 조회 (1+N 쿼리 방지)
     */
    public List<ErdColumnResponse> getColumnsByProjectKey(Long projectKey) {
        return erdColumnRepository.findByProjectKey(projectKey).stream()
                .map(ErdColumnResponse::from)
                .collect(Collectors.toList());
    }

    /**
     * ERD 컬럼 단건 조회
     */
    public ErdColumnResponse getColumnById(Long columnKey) {
        ErdColumn column = erdColumnRepository.findById(columnKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.ERD_COLUMN_NOT_FOUND));
        return ErdColumnResponse.from(column);
    }

    /**
     * ERD 컬럼 생성
     */
    @Transactional
    public ErdColumnResponse createColumn(Long tableKey, ErdColumnCreateRequest request) {
        ErdColumn column = ErdColumn.builder()
                .tableKey(tableKey)
                .logicalName(request.getLogicalName())
                .physicalName(request.getPhysicalName())
                .dataType(request.getDataType())
                .dataDetail(request.getDataDetail())
                .isNullable(request.getIsNullable())
                .isPrimaryKey(request.getIsPrimaryKey())
                .isForeignKey(request.getIsForeignKey())
                .isUnique(request.getIsUnique())
                .isIncremental(request.getIsIncremental())
                .defaultValue(request.getDefaultValue())
                .comment(request.getComment())
                .columnOrder(request.getColumnOrder())
                .build();

        ErdColumn savedColumn = erdColumnRepository.save(column);
        log.info("Created ERD column: {}", savedColumn.getColumnKey());
        return ErdColumnResponse.from(savedColumn);
    }

    /**
     * ERD 컬럼 수정
     */
    @Transactional
    public ErdColumnResponse updateColumn(Long columnKey, ErdColumnUpdateRequest request) {
        ErdColumn column = erdColumnRepository.findById(columnKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.ERD_COLUMN_NOT_FOUND));

        if (request.getLogicalName() != null) {
            column.updateLogicalName(request.getLogicalName());
        }
        if (request.getPhysicalName() != null) {
            column.updatePhysicalName(request.getPhysicalName());
        }
        if (request.getDataType() != null) {
            column.updateDataType(request.getDataType(), request.getDataDetail());
        }
        if (request.getIsNullable() != null || request.getIsPrimaryKey() != null ||
                request.getIsForeignKey() != null || request.getIsUnique() != null ||
                request.getIsIncremental() != null) {
            column.updateConstraints(
                    request.getIsNullable() != null ? request.getIsNullable() : column.getIsNullable(),
                    request.getIsPrimaryKey() != null ? request.getIsPrimaryKey() : column.getIsPrimaryKey(),
                    request.getIsForeignKey() != null ? request.getIsForeignKey() : column.getIsForeignKey(),
                    request.getIsUnique() != null ? request.getIsUnique() : column.getIsUnique(),
                    request.getIsIncremental() != null ? request.getIsIncremental() : column.getIsIncremental()
            );
        }
        if (request.getDefaultValue() != null) {
            column.updateDefaultValue(request.getDefaultValue());
        }
        if (request.getComment() != null) {
            column.updateComment(request.getComment());
        }
        if (request.getColumnOrder() != null) {
            column.updateColumnOrder(request.getColumnOrder());
        }

        log.info("Updated ERD column: {}", columnKey);
        return ErdColumnResponse.from(column);
    }

    /**
     * ERD 컬럼 삭제 (Soft Delete)
     */
    @Transactional
    public void deleteColumn(Long columnKey) {
        ErdColumn column = erdColumnRepository.findById(columnKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.ERD_COLUMN_NOT_FOUND));
        column.softDelete();
        log.info("Deleted ERD column: {}", columnKey);
    }

    /**
     * 컬럼 순서 변경 (WebSocket용)
     */
    @Transactional
    public void updateColumnOrder(Long columnKey, Integer columnOrder) {
        ErdColumn column = erdColumnRepository.findById(columnKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.ERD_COLUMN_NOT_FOUND));
        column.updateColumnOrder(columnOrder);
        log.info("Updated column order: columnKey={}, order={}", columnKey, columnOrder);
    }

    /**
     * 컬럼이 속한 테이블의 프로젝트 키 조회
     */
    public Long getProjectKeyByColumnKey(Long columnKey) {
        ErdColumn column = erdColumnRepository.findById(columnKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.ERD_COLUMN_NOT_FOUND));
        return erdTableService.getProjectKeyByTableKey(column.getTableKey());
    }
}
