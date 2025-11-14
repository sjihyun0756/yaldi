package com.yaldi.domain.erd.dto.websocket.event;

import com.yaldi.infra.websocket.dto.WebSocketEvent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Column delete event (key only)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ColumnDelEvent implements WebSocketEvent {
    private final String type = "COLUMN_DEL";

    private Long columnKey;
}
