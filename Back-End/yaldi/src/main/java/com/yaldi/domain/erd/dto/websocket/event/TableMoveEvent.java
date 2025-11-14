package com.yaldi.domain.erd.dto.websocket.event;

import com.fasterxml.jackson.annotation.JsonTypeName;
import com.yaldi.infra.websocket.dto.WebSocketEvent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * 테이블 이동 이벤트
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonTypeName("TABLE_MOVE")
public class TableMoveEvent implements WebSocketEvent {
    private final String type = "TABLE_MOVE";

    private Long tableKey;
    private BigDecimal xPosition;
    private BigDecimal yPosition;
}
