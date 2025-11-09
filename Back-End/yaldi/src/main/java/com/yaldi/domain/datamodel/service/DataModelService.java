package com.yaldi.domain.datamodel.service;

import com.yaldi.domain.datamodel.DataModelType;
import com.yaldi.domain.datamodel.dto.request.CreateDataModelRequest;
import com.yaldi.domain.datamodel.dto.request.UpdateDataModelRequest;
import com.yaldi.domain.datamodel.dto.response.DataModelDetailResponse;
import com.yaldi.domain.datamodel.dto.response.DataModelResponse;
import com.yaldi.domain.datamodel.entity.DataModel;
import com.yaldi.domain.datamodel.entity.DataModelErdColumnRelation;
import com.yaldi.domain.datamodel.repository.DataModelErdColumnRelationRepository;
import com.yaldi.domain.datamodel.repository.DataModelRepository;
import com.yaldi.domain.project.repository.ProjectMemberRelationRepository;
import com.yaldi.global.exception.GeneralException;
import com.yaldi.global.response.status.ErrorStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * 데이터 모델 서비스
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DataModelService {

    private final DataModelRepository dataModelRepository;
    private final DataModelErdColumnRelationRepository dataModelErdColumnRelationRepository;
    private final ProjectMemberRelationRepository projectMemberRelationRepository;

    /**
     * 데이터 모델 생성
     *
     * @param userKey 사용자 키
     * @param projectKey 프로젝트 키
     * @param request 생성 요청
     * @return 생성된 데이터 모델
     */
    @Transactional
    public DataModelResponse createDataModel(Integer userKey, Long projectKey, CreateDataModelRequest request) {
        // 1. 프로젝트 멤버 권한 확인
        validateProjectMember(userKey, projectKey);

        // 2. 모델명 중복 체크
        if (dataModelRepository.existsByProjectKeyAndName(projectKey, request.name())) {
            throw new GeneralException(ErrorStatus.DATA_MODEL_NAME_DUPLICATE);
        }

        // 3. DataModel 생성
        DataModel dataModel = DataModel.builder()
                .projectKey(projectKey)
                .name(request.name())
                .type(request.type())
                .description(request.description())
                .build();

        dataModel = dataModelRepository.save(dataModel);

        // 4. DataModelErdColumnRelation 생성
        Long modelKey = dataModel.getModelKey();
        List<DataModelErdColumnRelation> relations = request.columnKeys().stream()
                .map(columnKey -> DataModelErdColumnRelation.builder()
                        .modelKey(modelKey)
                        .columnKey(columnKey)
                        .build())
                .collect(Collectors.toList());

        dataModelErdColumnRelationRepository.saveAll(relations);

        log.info("DataModel created: modelKey={}, name={}, type={}, columnCount={}",
                dataModel.getModelKey(), dataModel.getName(), dataModel.getType(), request.columnKeys().size());

        return DataModelResponse.from(dataModel, request.columnKeys());
    }

    /**
     * 데이터 모델 목록 조회 (페이지네이션 + 타입 필터링)
     *
     * @param userKey 사용자 키
     * @param projectKey 프로젝트 키
     * @param type 타입 필터 (optional)
     * @param pageable 페이지 정보
     * @return 데이터 모델 목록
     */
    public Page<DataModelResponse> getDataModels(Integer userKey, Long projectKey,
                                                   DataModelType type, Pageable pageable) {
        // 1. 프로젝트 멤버 권한 확인
        validateProjectMember(userKey, projectKey);

        // 2. 타입 필터링 여부에 따라 조회
        Page<DataModel> dataModelsPage;
        if (type != null) {
            dataModelsPage = dataModelRepository.findByProjectKeyAndType(projectKey, type, pageable);
        } else {
            dataModelsPage = dataModelRepository.findByProjectKey(projectKey, pageable);
        }

        // 3. 각 DataModel의 컬럼 키 목록 조회 및 DTO 변환
        return dataModelsPage.map(dataModel -> {
            List<Long> columnKeys = dataModelErdColumnRelationRepository.findByModelKey(dataModel.getModelKey())
                    .stream()
                    .map(DataModelErdColumnRelation::getColumnKey)
                    .collect(Collectors.toList());

            return DataModelResponse.from(dataModel, columnKeys);
        });
    }

    /**
     * 데이터 모델 상세 조회 (생성된 코드 포함)
     *
     * @param userKey 사용자 키
     * @param projectKey 프로젝트 키
     * @param modelKey 모델 키
     * @return 데이터 모델 상세
     */
    public DataModelDetailResponse getDataModelDetail(Integer userKey, Long projectKey, Long modelKey) {
        // 1. 프로젝트 멤버 권한 확인
        validateProjectMember(userKey, projectKey);

        // 2. DataModel 조회
        DataModel dataModel = dataModelRepository.findById(modelKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.DATA_MODEL_NOT_FOUND));

        // 3. 프로젝트 일치 여부 확인
        if (!dataModel.getProjectKey().equals(projectKey)) {
            throw new GeneralException(ErrorStatus.DATA_MODEL_FORBIDDEN);
        }

        // 4. 컬럼 키 목록 조회
        List<Long> columnKeys = dataModelErdColumnRelationRepository.findByModelKey(modelKey)
                .stream()
                .map(DataModelErdColumnRelation::getColumnKey)
                .collect(Collectors.toList());

        // 5. 생성된 코드 생성 (TODO: CodeGenerator 서비스 호출)
        String generatedCode = generateCode(dataModel, columnKeys);

        return new DataModelDetailResponse(
                dataModel.getModelKey(),
                dataModel.getProjectKey(),
                dataModel.getName(),
                dataModel.getType(),
                dataModel.getDescription(),
                columnKeys,
                generatedCode,
                dataModel.getCreatedAt(),
                dataModel.getUpdatedAt()
        );
    }

    /**
     * 데이터 모델 수정
     *
     * @param userKey 사용자 키
     * @param projectKey 프로젝트 키
     * @param modelKey 모델 키
     * @param request 수정 요청
     * @return 수정된 데이터 모델
     */
    @Transactional
    public DataModelResponse updateDataModel(Integer userKey, Long projectKey, Long modelKey,
                                               UpdateDataModelRequest request) {
        // 1. 프로젝트 멤버 권한 확인
        validateProjectMember(userKey, projectKey);

        // 2. DataModel 조회
        DataModel dataModel = dataModelRepository.findById(modelKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.DATA_MODEL_NOT_FOUND));

        // 3. 프로젝트 일치 여부 확인
        if (!dataModel.getProjectKey().equals(projectKey)) {
            throw new GeneralException(ErrorStatus.DATA_MODEL_FORBIDDEN);
        }

        // 4. 이름 변경 (중복 체크)
        if (request.name() != null && !request.name().equals(dataModel.getName())) {
            if (dataModelRepository.existsByProjectKeyAndName(projectKey, request.name())) {
                throw new GeneralException(ErrorStatus.DATA_MODEL_NAME_DUPLICATE);
            }
            dataModel.updateName(request.name());
        }

        // 5. 타입 변경
        if (request.type() != null) {
            dataModel.updateType(request.type());
        }

        // 6. 설명 변경
        if (request.description() != null) {
            dataModel.updateDescription(request.description());
        }

        // 7. 컬럼 키 목록 변경
        List<Long> columnKeys;
        if (request.columnKeys() != null) {
            // 기존 관계 삭제 후 새로 생성
            dataModelErdColumnRelationRepository.deleteByModelKey(modelKey);

            List<DataModelErdColumnRelation> relations = request.columnKeys().stream()
                    .map(columnKey -> DataModelErdColumnRelation.builder()
                            .modelKey(modelKey)
                            .columnKey(columnKey)
                            .build())
                    .collect(Collectors.toList());

            dataModelErdColumnRelationRepository.saveAll(relations);
            columnKeys = request.columnKeys();
        } else {
            // 변경하지 않으면 기존 컬럼 키 조회
            columnKeys = dataModelErdColumnRelationRepository.findByModelKey(modelKey)
                    .stream()
                    .map(DataModelErdColumnRelation::getColumnKey)
                    .collect(Collectors.toList());
        }

        dataModelRepository.save(dataModel);

        log.info("DataModel updated: modelKey={}, name={}, type={}",
                dataModel.getModelKey(), dataModel.getName(), dataModel.getType());

        return DataModelResponse.from(dataModel, columnKeys);
    }

    /**
     * 데이터 모델 삭제 (Soft Delete)
     *
     * @param userKey 사용자 키
     * @param projectKey 프로젝트 키
     * @param modelKey 모델 키
     */
    @Transactional
    public void deleteDataModel(Integer userKey, Long projectKey, Long modelKey) {
        // 1. 프로젝트 멤버 권한 확인
        validateProjectMember(userKey, projectKey);

        // 2. DataModel 조회
        DataModel dataModel = dataModelRepository.findById(modelKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.DATA_MODEL_NOT_FOUND));

        // 3. 프로젝트 일치 여부 확인
        if (!dataModel.getProjectKey().equals(projectKey)) {
            throw new GeneralException(ErrorStatus.DATA_MODEL_FORBIDDEN);
        }

        // 4. Soft Delete
        dataModel.softDelete();
        dataModelRepository.save(dataModel);

        log.info("DataModel soft deleted: modelKey={}, name={}", dataModel.getModelKey(), dataModel.getName());
    }

    /**
     * 프로젝트 멤버 권한 검증
     */
    private void validateProjectMember(Integer userKey, Long projectKey) {
        if (!projectMemberRelationRepository.existsByMemberKeyAndProjectKey(userKey, projectKey)) {
            throw new GeneralException(ErrorStatus.PROJECT_FORBIDDEN);
        }
    }

    /**
     * 코드 생성 (임시 구현)
     * TODO: 별도 CodeGenerator 서비스로 분리
     */
    private String generateCode(DataModel dataModel, List<Long> columnKeys) {
        // 임시로 간단한 코드 생성
        // 실제로는 ErdColumn 정보를 조회해서 타입, 이름 등을 파싱해야 함
        return String.format(
                "// %s (%s)\n// TODO: Implement code generation\n// Columns: %s",
                dataModel.getName(),
                dataModel.getType(),
                columnKeys
        );
    }
}
