package com.yaldi.infra.websocket.service;

import com.yaldi.infra.kafka.service.CollaborationKafkaProducerService;
import com.yaldi.infra.websocket.dto.CollaborationEvent;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class CollaborationBatchService {

    private final CollaborationKafkaProducerService kafkaProducerService;

    private final Map<Long, Map<String, List<CollaborationEvent>>> eventBuffer = new ConcurrentHashMap<>();

    public void collectEvent(CollaborationEvent event) {
        eventBuffer
                .computeIfAbsent(event.getProjectId(), k -> new ConcurrentHashMap<>())
                .computeIfAbsent(event.getSender(), k -> new ArrayList<>())
                .add(event);

    }

    @Scheduled(fixedRate = 2000)
    public void flush() {
        eventBuffer.forEach((projectId, senderMap) -> {
            senderMap.forEach((sender, events) -> {
                if (events.isEmpty()) return;

                CollaborationEvent batchEvent = CollaborationEvent.builder()
                        .projectId(projectId)
                        .sender(sender)
                        .action("BATCH")
                        .payload(events.stream()
                                .map(CollaborationEvent::getPayload)
                                .toList())
                        .build();

                kafkaProducerService.publish(batchEvent);


                events.clear();
            });
        });
    }
}
