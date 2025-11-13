package com.yaldi.domain.erd.dto.websocket;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * ERD 테이블 이동 이벤트
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ErdTableMoveEvent {
    private Long tableKey;
    private BigDecimal xPosition;
    private BigDecimal yPosition;
}
