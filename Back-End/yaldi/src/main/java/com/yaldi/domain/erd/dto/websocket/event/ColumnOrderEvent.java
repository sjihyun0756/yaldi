package com.yaldi.domain.erd.dto.websocket.event;

import com.yaldi.infra.websocket.dto.WebSocketEvent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Column order change event (WebSocket Only)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ColumnOrderEvent implements WebSocketEvent {
    private final String type = "COLUMN_ORDER";

    private Long columnKey;
    private Integer columnOrder;
}
