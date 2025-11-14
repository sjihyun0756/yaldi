package com.yaldi.domain.erd.dto.websocket.event;

import com.fasterxml.jackson.annotation.JsonTypeName;
import com.yaldi.infra.websocket.dto.WebSocketEvent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 멤버 퇴장 이벤트
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonTypeName("MEMBER_LEAVE")
public class MemberLeaveEvent implements WebSocketEvent {
    private final String type = "MEMBER_LEAVE";

    private Long projectKey;
    private String userEmail;
    private String userName;
    private String userColor;
}
