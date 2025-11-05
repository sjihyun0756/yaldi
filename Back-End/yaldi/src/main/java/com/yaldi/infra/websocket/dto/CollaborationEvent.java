package com.yaldi.infra.websocket.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CollaborationEvent {
    private Long projectId;
    private String sender;// 이메일
    private String action;
    private Object payload;
}
