package com.yaldi.global.pubsub.redis;

import jakarta.annotation.Resource;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RedisPublisher {
    @Resource(name = "jsonRedisTemplate")
    private final RedisTemplate<String, Object> redisTemplate;

    public void publish(Long projectId, Object message) {
        String channel = "project:" + projectId + ":edit";
        redisTemplate.convertAndSend(channel, message);
    }
}

