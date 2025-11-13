package com.yaldi.domain.erd.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * ERD 테이블 생성 요청 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ErdTableCreateRequest {

    @NotNull(message = "Project key is required")
    private Long projectKey;

    @Builder.Default
    private String logicalName = "";

    @Builder.Default
    private String physicalName = "";

    @Builder.Default
    private BigDecimal xPosition = BigDecimal.ZERO;

    @Builder.Default
    private BigDecimal yPosition = BigDecimal.ZERO;

    @Pattern(regexp = "^[0-9A-Fa-f]{6}$", message = "Invalid color hex format")
    private String colorHex;
}
