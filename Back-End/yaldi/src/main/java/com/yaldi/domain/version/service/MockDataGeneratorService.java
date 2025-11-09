package com.yaldi.domain.version.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.yaldi.domain.project.ProjectMemberRole;
import com.yaldi.domain.project.entity.ProjectMemberRelation;
import com.yaldi.domain.project.repository.ProjectMemberRelationRepository;
import com.yaldi.domain.version.dto.*;
import com.yaldi.domain.version.dto.response.MockDataGenerateResponse;
import com.yaldi.domain.version.entity.MockData;
import com.yaldi.domain.version.entity.Version;
import com.yaldi.domain.version.support.SchemaTopologySorter;
import com.yaldi.domain.version.support.SqlConverter;
import com.yaldi.domain.version.repository.MockDataRepository;
import com.yaldi.domain.version.repository.VersionRepository;
import com.yaldi.global.exception.GeneralException;
import com.yaldi.global.response.status.ErrorStatus;
import com.yaldi.infra.s3.service.S3Service;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.datafaker.Faker;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

/**
 * Mock 데이터 생성 서비스
 * - 비즈니스 흐름 제어
 * - 권한 검증
 * - S3 업로드 및 DB 저장
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MockDataGeneratorService {

    private final VersionRepository versionRepository;
    private final MockDataRepository mockDataRepository;
    private final ProjectMemberRelationRepository projectMemberRelationRepository;
    private final S3Service s3Service;
    private final ObjectMapper objectMapper;

    // 전문 클래스들
    private final SchemaTopologySorter topologySorter;
    private final SqlConverter sqlConverter;

    /**
     * 더미 데이터 생성 메인 메서드
     */
    @Transactional
    public MockDataGenerateResponse generateMockData(Integer userKey, Long projectKey, Long versionKey, Integer rowCount) {

        // 1. 권한 검증
        validatePermission(userKey, projectKey);

        // 2. Version 조회 및 검증
        Version version = versionRepository.findById(versionKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.VERSION_NOT_FOUND));

        if (!version.getProjectKey().equals(projectKey)) {
            throw new GeneralException(ErrorStatus.VERSION_PROJECT_MISMATCH);
        }

        // 3. 디자인 검증 상태 확인 (SUCCESS만 허용)
        if (version.getDesignVerificationStatus() != com.yaldi.domain.version.DesignVerificationStatus.SUCCESS) {
            throw new GeneralException(ErrorStatus.VERSION_NOT_VERIFIED);
        }

        // 4. SchemaData 파싱
        SchemaData schemaData = parseSchemaData(version.getSchemaData());

        if (schemaData.getTables() == null || schemaData.getTables().isEmpty()) {
            throw new GeneralException(ErrorStatus.MOCK_DATA_EMPTY_SCHEMA);
        }

        // 5. FK 의존성 순서 결정 (위상 정렬)
        List<TableSchema> sortedTables = topologySorter.topologicalSort(
                schemaData.getTables(),
                schemaData.getRelations() != null ? schemaData.getRelations() : new ArrayList<>()
        );

        // 6. SQL 생성
        String sqlContent = generateSql(version, sortedTables, schemaData.getRelations(), rowCount);

        // 7. S3 업로드
        String fileName = String.format("mock_data_%s_%d.sql",
                version.getName().replace(".", "_"),
                System.currentTimeMillis()
        );
        String filePath = s3Service.uploadFile("mock-data", fileName, sqlContent);

        // 8. MockData 엔티티 저장
        MockData mockData = MockData.builder()
                .versionKey(versionKey)
                .fileName(fileName)
                .filePath(filePath)
                .rowCounts(rowCount.shortValue())
                .build();

        mockDataRepository.save(mockData);

        // 9. 응답 반환
        return new MockDataGenerateResponse(
                mockData.getMockDataKey(),
                versionKey,
                version.getName(),
                fileName,
                filePath,
                rowCount
        );
    }

    /**
     * 권한 검증 (OWNER 또는 ADMIN만 생성 가능)
     */
    private void validatePermission(Integer userKey, Long projectKey) {
        ProjectMemberRelation memberRelation = projectMemberRelationRepository
                .findByProjectKeyAndMemberKey(projectKey, userKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.PROJECT_NOT_MEMBER));

        if (memberRelation.getRole() != ProjectMemberRole.OWNER
                && memberRelation.getRole() != ProjectMemberRole.ADMIN) {
            throw new GeneralException(ErrorStatus.PROJECT_INSUFFICIENT_PERMISSION);
        }
    }

    /**
     * SchemaData 파싱
     */
    private SchemaData parseSchemaData(Map<String, Object> rawSchemaData) {
        try {
            String json = objectMapper.writeValueAsString(rawSchemaData);
            return objectMapper.readValue(json, SchemaData.class);
        } catch (Exception e) {
            log.error("schemaData 파싱 실패", e);
            throw new GeneralException(ErrorStatus.MOCK_DATA_GENERATION_FAILED);
        }
    }

    /**
     * SQL 생성
     */
    private String generateSql(
            Version version,
            List<TableSchema> sortedTables,
            List<RelationSchema> relations,
            Integer rowCount
    ) {
        Faker faker = new Faker(new Locale("ko"));
        StringBuilder sqlBuilder = new StringBuilder();

        // SQL 헤더
        sqlBuilder.append("-- Mock Data for Version: ").append(version.getName()).append("\n");
        sqlBuilder.append("-- Generated at: ").append(LocalDateTime.now()).append("\n");
        sqlBuilder.append("-- Row count per table: ").append(rowCount).append("\n\n");

        // PK 저장소
        Map<Long, List<Object>> generatedPKs = new HashMap<>();

        // 각 테이블에 대한 INSERT 문 생성
        for (TableSchema table : sortedTables) {
            String insertSql = sqlConverter.generateInsertStatements(
                    table,
                    relations != null ? relations : new ArrayList<>(),
                    rowCount,
                    generatedPKs,
                    faker
            );
            sqlBuilder.append(insertSql).append("\n\n");
        }

        return sqlBuilder.toString();
    }
}
