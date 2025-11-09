package com.yaldi.infra.websocket.controller;

import com.yaldi.infra.websocket.dto.CollaborationEvent;
import com.yaldi.infra.websocket.service.CollaborationBatchService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.stereotype.Controller;

/**
 * WebSocket -> Kafka 이벤트 송신 컨트롤러
 */
@Controller
@RequiredArgsConstructor
@Slf4j
public class CollaborationSocketController {

    private final CollaborationBatchService collaborationBatchService;

    @MessageMapping("/project/edit")
    public void handleEditEvent(CollaborationEvent event) {
        collaborationBatchService.collectEvent(event);
    }

}
