package com.yaldi.global.pubsub.controller;

import com.yaldi.global.pubsub.dto.CollaborationEvent;
import com.yaldi.global.pubsub.redis.RedisPublisher;
import com.yaldi.global.pubsub.service.RedisChannelService;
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

    @MessageMapping("/project/enter")
    public void enterProject(CollaborationEvent event) {
        redisChannelService.subscribe(event.getProjectId());
    }

    @MessageMapping("/project/edit")
    public void handleEditEvent(CollaborationEvent event) {
        redisPublisher.publish(event.getProjectId(), event);
    }

    @MessageMapping("/project/exit")
    public void exitProject(CollaborationEvent event) {
        redisChannelService.unsubscribe(event.getProjectId());
    }
}
