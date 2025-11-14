package com.yaldi.domain.erd.service;

import com.yaldi.domain.erd.dto.request.ErdRelationCreateRequest;
import com.yaldi.domain.erd.dto.response.ErdRelationResponse;
import com.yaldi.domain.erd.dto.request.ErdRelationUpdateRequest;
import com.yaldi.domain.erd.entity.ErdRelation;
import com.yaldi.domain.erd.repository.ErdRelationRepository;
import com.yaldi.global.exception.GeneralException;
import com.yaldi.global.response.status.ErrorStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * ERD 관계 서비스
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ErdRelationService {

    private final ErdRelationRepository erdRelationRepository;

    /**
     * 프로젝트의 ERD 관계 목록 조회
     */
    public List<ErdRelationResponse> getRelationsByProjectKey(Long projectKey) {
        return erdRelationRepository.findByProjectKey(projectKey).stream()
                .map(ErdRelationResponse::from)
                .collect(Collectors.toList());
    }

    /**
     * ERD 관계 단건 조회
     */
    public ErdRelationResponse getRelationById(Long relationKey) {
        ErdRelation relation = erdRelationRepository.findById(relationKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.ERD_RELATION_NOT_FOUND));
        return ErdRelationResponse.from(relation);
    }

    /**
     * ERD 관계 생성
     */
    @Transactional
    public ErdRelationResponse createRelation(Long projectKey, ErdRelationCreateRequest request) {
        ErdRelation relation = ErdRelation.builder()
                .projectKey(projectKey)
                .fromTableKey(request.getFromTableKey())
                .fromColumnKey(request.getFromColumnKey())
                .toTableKey(request.getToTableKey())
                .toColumnKey(request.getToColumnKey())
                .relationType(request.getRelationType())
                .constraintName(request.getConstraintName())
                .onDeleteAction(request.getOnDeleteAction())
                .onUpdateAction(request.getOnUpdateAction())
                .build();

        ErdRelation savedRelation = erdRelationRepository.save(relation);
        log.info("Created ERD relation: {}", savedRelation.getRelationKey());
        return ErdRelationResponse.from(savedRelation);
    }

    /**
     * ERD 관계 수정
     */
    @Transactional
    public ErdRelationResponse updateRelation(Long relationKey, ErdRelationUpdateRequest request) {
        ErdRelation relation = erdRelationRepository.findById(relationKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.ERD_RELATION_NOT_FOUND));

        if (request.getFromColumnKey() != null || request.getToColumnKey() != null) {
            relation.updateColumns(request.getFromColumnKey(), request.getToColumnKey());
        }
        if (request.getRelationType() != null) {
            relation.updateRelationType(request.getRelationType());
        }
        if (request.getConstraintName() != null) {
            relation.updateConstraintName(request.getConstraintName());
        }
        if (request.getOnDeleteAction() != null && request.getOnUpdateAction() != null) {
            relation.updateReferentialActions(request.getOnDeleteAction(), request.getOnUpdateAction());
        }

        log.info("Updated ERD relation: {}", relationKey);
        return ErdRelationResponse.from(relation);
    }

    /**
     * ERD 관계 삭제 (Soft Delete)
     */
    @Transactional
    public void deleteRelation(Long relationKey) {
        ErdRelation relation = erdRelationRepository.findById(relationKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.ERD_RELATION_NOT_FOUND));
        relation.softDelete();
        log.info("Deleted ERD relation: {}", relationKey);
    }

    /**
     * Relation 키로 Project 키 조회
     */
    public Long getProjectKeyByRelationKey(Long relationKey) {
        ErdRelation relation = erdRelationRepository.findById(relationKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.ERD_RELATION_NOT_FOUND));
        return relation.getProjectKey();
    }
}
