package com.yaldi.domain.datamodel.dto.request;

import com.yaldi.domain.datamodel.DataModelType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * 데이터 모델 생성 요청 DTO
 *
 * <p>생성 방식:</p>
 * <ul>
 *   <li>ENTITY: ERD 테이블의 모든 컬럼 키를 포함 (프론트에서 자동 수집)</li>
 *   <li>DTO_REQUEST/RESPONSE: 사용자가 선택한 컬럼 키만 포함</li>
 * </ul>
 */
@Schema(description = "데이터 모델 생성 요청")
public record CreateDataModelRequest(

        @Schema(description = "모델명 (예: UserEntity, CreateUserRequest)", example = "UserEntity")
        @NotBlank(message = "모델명은 필수입니다")
        @Size(min = 1, max = 500, message = "모델명은 1자 이상 500자 이하이어야 합니다")
        String name,

        @Schema(description = "모델 타입", example = "ENTITY",
                allowableValues = {"ENTITY", "DTO_REQUEST", "DTO_RESPONSE"})
        @NotNull(message = "모델 타입은 필수입니다")
        DataModelType type,

        @Schema(description = "설명 (선택)", example = "사용자 인증 및 기본 프로필 정보를 저장합니다.")
        String description,

        @Schema(description = "포함할 ERD 컬럼 키 목록 (ENTITY: 테이블의 모든 컬럼, DTO: 선택한 컬럼)",
                example = "[1, 2, 3]")
        @NotEmpty(message = "컬럼 목록은 최소 1개 이상이어야 합니다")
        List<Long> columnKeys
) {
}
