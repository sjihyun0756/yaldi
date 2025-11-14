package com.yaldi.domain.erd.dto.websocket.event;

import com.fasterxml.jackson.annotation.JsonTypeName;
import com.yaldi.infra.websocket.dto.WebSocketEvent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Cursor position event (WebSocket Only, fully volatile)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonTypeName("CURSOR_POS")
public class CursorPosEvent implements WebSocketEvent {
    private final String type = "CURSOR_POS";

    private Long projectKey;
    private String userEmail;
    private String userName;
    private String userColor;
    private BigDecimal xPosition;
    private BigDecimal yPosition;
}
