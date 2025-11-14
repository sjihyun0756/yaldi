package com.yaldi.domain.comment.dto.event;

import com.fasterxml.jackson.annotation.JsonTypeName;
import com.yaldi.infra.websocket.dto.WebSocketEvent;
import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonTypeName("COMMENT_CREATED")
public class CommentCreatedEvent implements WebSocketEvent {

    private Long commentKey;
    private Long projectKey;
    private Long tableKey;
    private Integer userKey;
    private String userName;
    private String content;
    private String colorHex;
    private BigDecimal xPosition;
    private BigDecimal yPosition;
    private Boolean isResolved;

    @Override
    public String getType() {
        return "COMMENT_CREATED";
    }
}
