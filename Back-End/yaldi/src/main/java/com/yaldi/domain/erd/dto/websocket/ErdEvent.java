package com.yaldi.domain.erd.dto.websocket;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * ERD WebSocket 이벤트
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ErdEvent {
    private Long projectKey;
    private String sender;          // 보낸 사용자 이메일
    private ErdEventType eventType; // 이벤트 타입
    private Object payload;         // 실제 데이터 (ErdTableMoveEvent, ErdTableResponse 등)
}
