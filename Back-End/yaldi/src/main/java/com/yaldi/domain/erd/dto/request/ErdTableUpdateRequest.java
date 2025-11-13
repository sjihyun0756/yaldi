package com.yaldi.domain.erd.dto.request;

import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * ERD 테이블 수정 요청 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ErdTableUpdateRequest {

    private String logicalName;

    private String physicalName;

    private BigDecimal xPosition;

    private BigDecimal yPosition;

    @Pattern(regexp = "^[0-9A-Fa-f]{6}$", message = "Invalid color hex format")
    private String colorHex;
}
