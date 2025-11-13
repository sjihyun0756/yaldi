package com.yaldi.domain.erd.dto.websocket;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * 커서 위치 공유 이벤트 (D 타입: WebSocket Only)
 * DB/Redis 저장 없이 Kafka로만 전송 (완전 휘발성)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ErdCursorEvent {
    private Long projectKey;
    private String userEmail;
    private String userName;
    private String userColor;
    private BigDecimal xPosition;
    private BigDecimal yPosition;
}
