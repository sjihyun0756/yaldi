package com.yaldi.infra.websocket.dto;

import com.fasterxml.jackson.annotation.JsonTypeInfo;

/**
 * WebSocket 이벤트 기본 인터페이스
 */
@JsonTypeInfo(use = JsonTypeInfo.Id.NONE)
public interface WebSocketEvent {
    String getType();
}
