package com.yaldi.domain.version.service;

import com.yaldi.domain.erd.entity.ErdColumn;
import com.yaldi.domain.erd.entity.ErdRelation;
import com.yaldi.domain.erd.entity.ErdTable;
import com.yaldi.domain.erd.entity.ReferentialActionType;
import com.yaldi.domain.erd.entity.RelationType;
import com.yaldi.domain.erd.repository.ErdColumnRepository;
import com.yaldi.domain.erd.repository.ErdRelationRepository;
import com.yaldi.domain.erd.repository.ErdTableRepository;
import com.yaldi.domain.project.entity.Project;
import com.yaldi.domain.project.repository.ProjectMemberRelationRepository;
import com.yaldi.domain.project.repository.ProjectRepository;
import com.yaldi.domain.version.dto.kafka.VersionProcessingMessage;
import com.yaldi.domain.version.dto.request.CreateVersionRequest;
import com.yaldi.domain.version.dto.request.UpdateVersionRequest;
import com.yaldi.domain.version.dto.request.UpdateVersionVisibilityRequest;
import com.yaldi.domain.version.dto.response.VersionListResponse;
import com.yaldi.domain.version.dto.response.VersionResponse;
import com.yaldi.domain.version.entity.Version;
import com.yaldi.domain.version.repository.VersionRepository;
import com.yaldi.global.asyncjob.entity.AsyncJob;
import com.yaldi.global.exception.GeneralException;
import com.yaldi.global.response.status.ErrorStatus;
import com.yaldi.global.asyncjob.service.AsyncJobService;
import java.math.BigDecimal;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class VersionService {

    private static final String JOB_TYPE_VERSION_VERIFICATION = "VERSION_VERIFICATION";

    private final VersionRepository versionRepository;
    private final ProjectRepository projectRepository;
    private final ProjectMemberRelationRepository projectMemberRelationRepository;
    private final AsyncJobService asyncJobService;
    private final VersionProcessingProducerService verificationProducerService;
    private final ErdTableRepository erdTableRepository;
    private final ErdRelationRepository erdRelationRepository;
    private final ErdColumnRepository erdColumnRepository;

    @Transactional
    public VersionResponse createVersion(Integer userKey, Long projectKey, CreateVersionRequest request) {
        Project project = projectRepository.findById(projectKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.PROJECT_NOT_FOUND));

        validateProjectMember(userKey, projectKey);

        Version version = Version.builder()
                .projectKey(projectKey)
                .name(request.name())
                .description(request.description() != null ? request.description() : "")
                .schemaData(request.schemaData())
                .isPublic(request.isPublic() != null ? request.isPublic() : false)
                .build();

        version = versionRepository.save(version);

        log.info("Version created: versionKey={}, projectKey={}, name={}, status={}",
                version.getVersionKey(), projectKey, version.getName(), version.getDesignVerificationStatus());

        AsyncJob asyncJob = asyncJobService.createJob(
                JOB_TYPE_VERSION_VERIFICATION,
                userKey,
                version.getVersionKey()
        );

        version.updateAsyncJob(asyncJob);
        version = versionRepository.save(version);

        // Kafka 메시지 발행
        VersionProcessingMessage message = new VersionProcessingMessage(
                asyncJob.getJobId(),
                version.getVersionKey(),
                projectKey,
                project.getName(),
                project.getDescription() != null ? project.getDescription() : "",
                project.getImageUrl(),
                version.getName(),
                version.getDescription() != null ? version.getDescription() : "",
                version.getSchemaData()
        );

        verificationProducerService.publishVersionVerificationRequest(message);

        return VersionResponse.from(version);
    }

    @Transactional(readOnly = true)
    public Page<VersionListResponse> getVersions(Integer userKey, Long projectKey, int page) {
        projectRepository.findById(projectKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.PROJECT_NOT_FOUND));

        validateProjectMember(userKey, projectKey);

        Pageable pageable = PageRequest.of(page, 10);
        Page<Version> versions = versionRepository.findByProjectKeyOrderByVersionKeyDesc(projectKey, pageable);

        return versions.map(VersionListResponse::from);
    }

    @Transactional(readOnly = true)
    public VersionResponse getVersion(Integer userKey, Long versionKey) {
        Version version = versionRepository.findById(versionKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.VERSION_NOT_FOUND));

        Long projectKey = version.getProjectKey();
        projectRepository.findById(projectKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.PROJECT_NOT_FOUND));

        validateProjectMember(userKey, projectKey);

        return VersionResponse.from(version);
    }

    @Transactional
    public VersionResponse updateVersion(Integer userKey, Long versionKey, UpdateVersionRequest request) {
        Version version = versionRepository.findById(versionKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.VERSION_NOT_FOUND));

        Long projectKey = version.getProjectKey();
        projectRepository.findById(projectKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.PROJECT_NOT_FOUND));

        validateProjectMember(userKey, projectKey);

        if (request.name() != null && !request.name().isBlank()) version.updateName(request.name());
        if (request.description() != null) version.updateDescription(request.description());

        Version updatedVersion = versionRepository.save(version);

        return VersionResponse.from(updatedVersion);
    }

    /**
     * 버전 공개 여부 수정 (Public/Private 토글)
     */
    @Transactional
    public VersionResponse updateVisibility(Integer userKey, Long versionKey, UpdateVersionVisibilityRequest request) {
        Version version = versionRepository.findById(versionKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.VERSION_NOT_FOUND));

        Long projectKey = version.getProjectKey();
        projectRepository.findById(projectKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.PROJECT_NOT_FOUND));

        validateProjectMember(userKey, projectKey);

        // Public/Private 설정
        if (request.isPublic()) {
            version.makePublic();
        } else {
            version.makePrivate();
        }

        Version updatedVersion = versionRepository.save(version);

        log.info("Version visibility updated: versionKey={}, isPublic={}",
                updatedVersion.getVersionKey(), updatedVersion.getIsPublic());

        return VersionResponse.from(updatedVersion);
    }

    //프로젝트의 Public 버전 리스트 조회 (권한 확인 없음)
    @Transactional(readOnly = true)
    public List<VersionListResponse> getPublicVersions(Long projectKey) {

        projectRepository.findById(projectKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.PROJECT_NOT_FOUND));

        List<Version> versions = versionRepository.findByProjectKeyAndIsPublicTrueOrderByCreatedAtDesc(projectKey);

        return versions.stream()
                .map(VersionListResponse::from)
                .collect(Collectors.toList());
    }

    /**
     * Public 버전 상세 조회 (권한 확인 없음)
     * 검색 결과에서 버전 선택 시 해당 버전의 ERD 정보(version의 jsonb)를 조회
     */
    @Transactional(readOnly = true)
    public VersionResponse getPublicVersion(Long projectKey, Long versionKey) {

        projectRepository.findById(projectKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.PROJECT_NOT_FOUND));

        Version version = versionRepository.findById(versionKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.VERSION_NOT_FOUND));

        if (!version.getProjectKey().equals(projectKey)) {
            throw new GeneralException(ErrorStatus.VERSION_NOT_FOUND);
        }

        if (!version.getIsPublic()) {
            throw new GeneralException(ErrorStatus.VERSION_FORBIDDEN);
        }

        return VersionResponse.from(version);
    }

    private void validateProjectMember(Integer userKey, Long projectKey) {
        if (!projectMemberRelationRepository.existsByProjectKeyAndMemberKey(projectKey, userKey)) {
            throw new GeneralException(ErrorStatus.PROJECT_FORBIDDEN);
        }
    }

    @Transactional
    public VersionResponse rollbackToVersion(Integer userKey, Long versionKey) {

        Version version = versionRepository.findById(versionKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.VERSION_NOT_FOUND));

        Long projectKey = version.getProjectKey();

        validateProjectMember(userKey, projectKey);

        Map<String, Object> schema = version.getSchemaData();

        List<Map<String, Object>> tables = safeList(schema.get("tables"));
        List<Map<String, Object>> relations = safeList(schema.get("relations"));

        // 1) 기존 ERD 완전 삭제
        deleteAllErdObjects(projectKey);

        Map<Long, Long> tableKeyMap = new HashMap<>();
        Map<Long, Long> columnKeyMap = new HashMap<>();

        // 2) 테이블 & 컬럼 생성
        for (Map<String, Object> table : tables) {

            Long oldTableKey = toLong(table.get("tableKey"));

            ErdTable newTable = erdTableRepository.save(
                    ErdTable.builder()
                            .projectKey(projectKey)
                            .logicalName(toStringSafe(table.get("logicalName"), ""))
                            .physicalName(toStringSafe(table.get("physicalName"), ""))
                            .xPosition(toBigDecimal(table.get("xPosition"), BigDecimal.ZERO))
                            .yPosition(toBigDecimal(table.get("yPosition"), BigDecimal.ZERO))
                            .colorHex(toStringSafe(table.get("colorHex"), null))
                            .build()
            );

            tableKeyMap.put(oldTableKey, newTable.getTableKey());

            // 컬럼 생성
            List<Map<String, Object>> columns = safeList(table.get("columns"));

            for (Map<String, Object> column : columns) {

                Long oldColumnKey = toLong(column.get("columnKey"));

                ErdColumn newCol = erdColumnRepository.save(
                        ErdColumn.builder()
                                .tableKey(newTable.getTableKey())
                                .logicalName(toStringSafe(column.get("logicalName"), ""))
                                .physicalName(toStringSafe(column.get("physicalName"), ""))
                                .dataType(toStringSafe(column.get("dataType"), "VARCHAR"))
                                .dataDetail(toArray(column.get("dataDetail")))
                                .isNullable(toBoolean(column.get("isNullable"), true))
                                .isPrimaryKey(toBoolean(column.get("isPrimaryKey"), false))
                                .isForeignKey(toBoolean(column.get("isForeignKey"), false))
                                .isUnique(toBoolean(column.get("isUnique"), false))
                                .isIncremental(toBoolean(column.get("isIncremental"), false))
                                .defaultValue(toStringSafe(column.get("defaultValue"), null))
                                .comment(toStringSafe(column.get("comment"), null))
                                .columnOrder(toInteger(column.get("columnOrder"), 0))
                                .build()
                );

                columnKeyMap.put(oldColumnKey, newCol.getColumnKey());
            }
        }

        // 3) 관계 재생성
        for (Map<String, Object> relation : relations) {

            Long oldFromTableKey = toLong(relation.get("fromTableKey"));
            Long oldToTableKey = toLong(relation.get("toTableKey"));
            Long oldFromColumnKey = toLongOrNull(relation.get("fromColumnKey"));
            Long oldToColumnKey = toLongOrNull(relation.get("toColumnKey"));

            erdRelationRepository.save(
                    ErdRelation.builder()
                            .projectKey(projectKey)
                            .fromTableKey(tableKeyMap.get(oldFromTableKey))
                            .toTableKey(tableKeyMap.get(oldToTableKey))
                            .fromColumnKey(oldFromColumnKey == null ? null : columnKeyMap.get(oldFromColumnKey))
                            .toColumnKey(oldToColumnKey == null ? null : columnKeyMap.get(oldToColumnKey))
                            .relationType(toRelationType(relation.get("relationType")))
                            .constraintName(toStringSafe(relation.get("constraintName"), ""))
                            .onDeleteAction(toReferential(relation.get("onDeleteAction")))
                            .onUpdateAction(toReferential(relation.get("onUpdateAction")))
                            .build()
            );
        }
        VersionResponse response = VersionResponse.from(version);

        log.info("ERD 롤백 완료 - projectKey={}, versionKey={}", projectKey, versionKey);
        return response;
    }

    // ============================================================
    // 삭제 로직
    // ============================================================

    private void deleteAllErdObjects(Long projectKey) {
        erdRelationRepository.deleteAll(erdRelationRepository.findByProjectKey(projectKey));
        erdColumnRepository.deleteAll(erdColumnRepository.findByProjectKey(projectKey));
        erdTableRepository.deleteAll(erdTableRepository.findByProjectKey(projectKey));
    }

    // ============================================================
    // 유틸 함수들 — 모든 null / 형변환 에러 방지
    // ============================================================

    private List<Map<String, Object>> safeList(Object obj) {
        if (obj instanceof List<?> list) {
            return (List<Map<String, Object>>) list;
        }
        return Collections.emptyList();
    }

    private Long toLong(Object obj) {
        if (obj instanceof Integer i) return i.longValue();
        if (obj instanceof Long l) return l;
        if (obj == null) return -1L;
        return Long.parseLong(obj.toString());
    }

    private Long toLongOrNull(Object obj) {
        if (obj == null) return null;
        return toLong(obj);
    }

    private Integer toInteger(Object obj, int defaultValue) {
        if (obj == null) return defaultValue;
        if (obj instanceof Integer i) return i;
        return Integer.parseInt(obj.toString());
    }

    private Boolean toBoolean(Object obj, boolean defaultValue) {
        if (obj == null) return defaultValue;
        if (obj instanceof Boolean b) return b;
        return Boolean.parseBoolean(obj.toString());
    }

    private BigDecimal toBigDecimal(Object obj, BigDecimal defaultValue) {
        if (obj == null) return defaultValue;
        try {
            return new BigDecimal(obj.toString());
        } catch (Exception e) {
            return defaultValue;
        }
    }

    private String toStringSafe(Object obj, String defaultValue) {
        return obj == null ? defaultValue : obj.toString();
    }

    private String[] toArray(Object obj) {
        if (obj == null) return null;
        if (obj instanceof List<?> list) {
            return list.stream().map(String::valueOf).toArray(String[]::new);
        }
        return null;
    }

    private RelationType toRelationType(Object obj) {
        if (obj == null) return RelationType.OPTIONAL_ONE_TO_MANY; // 기본값
        try {
            return RelationType.valueOf(obj.toString());
        } catch (Exception e) {
            return RelationType.OPTIONAL_ONE_TO_MANY;
        }
    }

    private ReferentialActionType toReferential(Object obj) {
        if (obj == null) return ReferentialActionType.NO_ACTION;
        try {
            return ReferentialActionType.valueOf(obj.toString());
        } catch (Exception e) {
            return ReferentialActionType.NO_ACTION;
        }
    }
}
