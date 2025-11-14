package com.yaldi.domain.erd.dto.websocket.event;

import com.yaldi.infra.websocket.dto.WebSocketEvent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 멤버 입장 이벤트
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MemberJoinEvent implements WebSocketEvent {
    private final String type = "MEMBER_JOIN";

    private Long projectKey;
    private String userEmail;
    private String userName;
    private String userColor;
}
