package com.yaldi.infra.kafka.service;

import com.yaldi.infra.websocket.dto.CollaborationEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class CollaborationKafkaProducerService {
    private final KafkaProducerService kafkaProducerService;

    private static final String COLLAB_TOPIC = "yaldi.collaboration.topic";

    public void publish(CollaborationEvent event) {
        kafkaProducerService.sendMessage(COLLAB_TOPIC, event);
    }
}
