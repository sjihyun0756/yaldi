package com.yaldi.domain.datamodel.dto.response;

import com.yaldi.domain.datamodel.DataModelType;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.OffsetDateTime;
import java.util.List;

/**
 * 데이터 모델 상세 응답 DTO (생성된 코드 포함)
 * 상세 조회 시 사용 - 복사 기능을 위해 생성된 코드 포함
 */
@Schema(description = "데이터 모델 상세 응답")
public record DataModelDetailResponse(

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

        @Schema(description = "생성된 코드 (복사용)",
                example = "public class UserEntity {\n    private Long userKey;\n    private String email;\n    private String nickname;\n}")
        String generatedCode,

        @Schema(description = "생성 시각")
        OffsetDateTime createdAt,

        @Schema(description = "수정 시각")
        OffsetDateTime updatedAt
) {
}