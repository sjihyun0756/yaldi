package com.yaldi.domain.comment.dto.event;

import com.fasterxml.jackson.annotation.JsonTypeName;
import com.yaldi.infra.websocket.dto.WebSocketEvent;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonTypeName("REPLY_DELETED")
public class ReplyDeletedEvent implements WebSocketEvent {

    private Long replyKey;
    private Long commentKey;
    private Long projectKey;

    @Override
    public String getType() {
        return "REPLY_DELETED";
    }
}