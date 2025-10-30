package com.yaldi.global.pubsub.redis;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.yaldi.global.pubsub.dto.CollaborationEvent;
import com.yaldi.global.response.SocketResponse;
import java.nio.charset.StandardCharsets;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class RedisSubscriber implements MessageListener {

    private final ObjectMapper objectMapper;
    private final SimpMessagingTemplate messagingTemplate;

    @Override
    public void onMessage(Message message, byte[] pattern) {
        try {
            String body = new String(message.getBody(), StandardCharsets.UTF_8);
            CollaborationEvent event = objectMapper.readValue(body, CollaborationEvent.class);

            SocketResponse<CollaborationEvent> response = SocketResponse.<CollaborationEvent>builder()
                    .status("success")
                    .message("Edit event received")
                    .data(event)
                    .build();

            messagingTemplate.convertAndSend("/topic/project/" + event.getProjectId(), response);

        } catch (Exception e) {
            log.error("RedisSubscriber error: {}", e.getMessage(), e);
            SocketResponse<?> error = SocketResponse.builder()
                    .status("error")
                    .message(e.getMessage())
                    .data(null)
                    .build();
            messagingTemplate.convertAndSend("/topic/error", error);
        }
    }
}
