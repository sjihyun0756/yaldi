package com.yaldi.domain.erd.dto.websocket;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 프로젝트 멤버 입장/퇴장 이벤트
 */
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectMemberEvent {
    private Long projectKey;
    private String userEmail;
    private String userName;
    private String eventType; // "JOIN" or "LEAVE"
    private String userColor; // 사용자 색상
}
