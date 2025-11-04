package com.yaldi.infra.websocket.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CollaborationEvent {
    private Long projectId;
    private String sender; //사용자 이메일? or 닉네임?
    private String action; //행위
    private String payload; // 세부 데이터
}
