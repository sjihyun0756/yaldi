package com.yaldi.domain.comment.dto.event;

import com.fasterxml.jackson.annotation.JsonTypeName;
import com.yaldi.infra.websocket.dto.WebSocketEvent;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonTypeName("REPLY_CREATED")
public class ReplyCreatedEvent implements WebSocketEvent {

    private Long replyKey;
    private Long commentKey;
    private Long projectKey;
    private Integer userKey;
    private String userName;
    private String content;

    @Override
    public String getType() {
        return "REPLY_CREATED";
    }
}