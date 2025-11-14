package com.yaldi.domain.erd.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * ERD 컬럼 생성 요청 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ErdColumnCreateRequest {

    @NotBlank(message = "논리명은 필수입니다")
    @Size(max = 100, message = "논리명은 100자 이하여야 합니다")
    private String logicalName;

    @NotBlank(message = "물리명은 필수입니다")
    @Size(max = 64, message = "물리명은 64자 이하여야 합니다")
    @Pattern(regexp = "^[a-zA-Z_][a-zA-Z0-9_]*$", message = "물리명은 영문, 숫자, 언더스코어만 사용 가능하며 숫자로 시작할 수 없습니다")
    private String physicalName;

    @NotBlank(message = "데이터 타입은 필수입니다")
    @Size(max = 50, message = "데이터 타입은 50자 이하여야 합니다")
    private String dataType;

    private String[] dataDetail;

    @Builder.Default
    private Boolean isNullable = true;

    @Builder.Default
    private Boolean isPrimaryKey = false;

    @Builder.Default
    private Boolean isForeignKey = false;

    @Builder.Default
    private Boolean isUnique = false;

    @Builder.Default
    private Boolean isIncremental = false;

    @Size(max = 255, message = "기본값은 255자 이하여야 합니다")
    private String defaultValue;

    @Size(max = 500, message = "주석은 500자 이하여야 합니다")
    private String comment;

    @Builder.Default
    @PositiveOrZero(message = "컬럼 순서는 0 이상이어야 합니다")
    private Integer columnOrder = 0;
}
