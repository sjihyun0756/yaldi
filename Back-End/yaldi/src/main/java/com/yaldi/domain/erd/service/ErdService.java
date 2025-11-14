package com.yaldi.domain.erd.service;

import com.yaldi.domain.erd.dto.response.ErdResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * ERD 통합 서비스
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ErdService {

    private final ErdTableService erdTableService;
    private final ErdColumnService erdColumnService;
    private final ErdRelationService erdRelationService;

    /**
     * 프로젝트의 전체 ERD 데이터 조회
     */
    public ErdResponse getErdByProjectKey(Long projectKey) {
        return ErdResponse.builder()
                .projectKey(projectKey)
                .tables(erdTableService.getTablesByProjectKey(projectKey))
                .columns(erdTableService.getTablesByProjectKey(projectKey).stream()
                        .flatMap(table -> erdColumnService.getColumnsByTableKey(table.getTableKey()).stream())
                        .toList())
                .relations(erdRelationService.getRelationsByProjectKey(projectKey))
                .build();
    }
}
