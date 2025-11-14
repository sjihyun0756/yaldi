package com.yaldi.domain.erd.dto.websocket.event;

import com.yaldi.infra.websocket.dto.WebSocketEvent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Relation delete event (key only)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RelationDelEvent implements WebSocketEvent {
    private final String type = "RELATION_DEL";

    private Long relationKey;
}
