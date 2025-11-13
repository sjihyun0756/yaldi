package com.yaldi.domain.erd.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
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

    @NotNull(message = "Table key is required")
    private Long tableKey;

    @NotBlank(message = "Logical name is required")
    private String logicalName;

    @NotBlank(message = "Physical name is required")
    private String physicalName;

    @NotBlank(message = "Data type is required")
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

    private String defaultValue;

    private String comment;

    @Builder.Default
    private Integer columnOrder = 0;
}
