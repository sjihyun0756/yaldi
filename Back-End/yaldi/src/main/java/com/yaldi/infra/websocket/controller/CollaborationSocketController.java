package com.yaldi.infra.websocket.controller;

import com.yaldi.infra.redis.RedisPublisher;
import com.yaldi.infra.websocket.dto.CollaborationEvent;
import com.yaldi.infra.websocket.service.CollaborationBatchService;
import com.yaldi.infra.websocket.service.RedisChannelService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
@Slf4j
public class CollaborationSocketController {

    private final RedisPublisher redisPublisher;
    private final RedisChannelService redisChannelService;
    private final CollaborationBatchService collaborationBatchService;

    @MessageMapping("/project/enter")
    public void enterProject(CollaborationEvent event) {
        redisChannelService.subscribe(event.getProjectId());
    }

    @MessageMapping("/project/edit")
    public void handleEditEvent(CollaborationEvent event) {
        collaborationBatchService.collectEvent(event);
    }


    @MessageMapping("/project/exit")
    public void exitProject(CollaborationEvent event) {
        redisChannelService.unsubscribe(event.getProjectId());
    }
}
