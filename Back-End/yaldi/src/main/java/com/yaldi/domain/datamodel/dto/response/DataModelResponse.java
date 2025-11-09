package com.yaldi.domain.datamodel.dto.response;

import com.yaldi.domain.datamodel.DataModelType;
import com.yaldi.domain.datamodel.entity.DataModel;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.OffsetDateTime;
import java.util.List;

/**
 * 데이터 모델 응답 DTO
 */
@Schema(description = "데이터 모델 응답")
public record DataModelResponse(

        @Schema(description = "모델 키", example = "1")
        Long modelKey,

        @Schema(description = "프로젝트 키", example = "10")
        Long projectKey,

        @Schema(description = "모델명", example = "UserEntity")
        String name,

        @Schema(description = "모델 타입", example = "ENTITY")
        DataModelType type,

        @Schema(description = "설명", example = "사용자 인증 및 기본 프로필 정보를 저장합니다.")
        String description,

        @Schema(description = "포함된 컬럼 키 목록", example = "[1, 2, 3]")
        List<Long> columnKeys,

        @Schema(description = "생성 시각")
        OffsetDateTime createdAt,

        @Schema(description = "수정 시각")
        OffsetDateTime updatedAt
) {
    /**
     * DataModel Entity를 DataModelResponse DTO로 변환
     */
    public static DataModelResponse from(DataModel dataModel, List<Long> columnKeys) {
        return new DataModelResponse(
                dataModel.getModelKey(),
                dataModel.getProjectKey(),
                dataModel.getName(),
                dataModel.getType(),
                dataModel.getDescription(),
                columnKeys,
                dataModel.getCreatedAt(),
                dataModel.getUpdatedAt()
        );
    }
}
