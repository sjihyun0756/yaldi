package com.yaldi.domain.datamodel.dto.request;

import com.yaldi.domain.datamodel.DataModelType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * 데이터 모델 수정 요청 DTO
 *
 * <p>모든 필드가 Optional - 변경할 필드만 전송</p>
 */
@Schema(description = "데이터 모델 수정 요청")
public record UpdateDataModelRequest(

        @Schema(description = "모델명 (선택)", example = "UpdatedUserEntity")
        @Size(min = 1, max = 500, message = "모델명은 1자 이상 500자 이하이어야 합니다")
        String name,

        @Schema(description = "모델 타입 (선택)", example = "DTO_RESPONSE")
        DataModelType type,

        @Schema(description = "설명 (선택)", example = "수정된 설명입니다.")
        String description,

        @Schema(description = "포함할 ERD 컬럼 키 목록 (선택)", example = "[1, 2, 3, 4]")
        List<Long> columnKeys
) {
}
