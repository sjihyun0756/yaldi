package com.yaldi.domain.erd.dto.websocket.event;

import com.yaldi.infra.websocket.dto.WebSocketEvent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 테이블 색상 변경 이벤트
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TableColorEvent implements WebSocketEvent {
    private final String type = "TABLE_COLOR";

    private Long tableKey;
    private String colorHex;
}
