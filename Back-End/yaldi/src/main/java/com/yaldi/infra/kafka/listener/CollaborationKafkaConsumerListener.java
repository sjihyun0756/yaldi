package com.yaldi.infra.kafka.listener;

import com.yaldi.global.response.SocketResponse;
import com.yaldi.infra.websocket.dto.CollaborationEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class CollaborationKafkaConsumerListener {

    private final SimpMessagingTemplate messagingTemplate;

    @KafkaListener(
            topics = "yaldi.collaboration.topic",
            groupId = "yaldi-collaboration-group",
            containerFactory = "collaborationKafkaListenerContainerFactory"
    )
    public void consume(CollaborationEvent event) {
        SocketResponse<CollaborationEvent> response = SocketResponse.<CollaborationEvent>builder()
                .status("success")
                .message("Edit event via Kafka")
                .data(event)
                .build();

        messagingTemplate.convertAndSend("/topic/project/" + event.getProjectId(), response);
    }

}
