package com.yaldi.infra.websocket.service;

import com.yaldi.infra.redis.RedisSubscriber;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.listener.ChannelTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class RedisChannelService {

    private final RedisMessageListenerContainer container;
    private final RedisSubscriber redisSubscriber;

    // 현재 구독 중인 채널 관리
    private final Map<String, ChannelTopic> topics = new ConcurrentHashMap<>();

    // 프로젝트별 활성 사용자 수 관리
    private final Map<Long, AtomicInteger> activeUserCount = new ConcurrentHashMap<>();

    public synchronized void subscribe(Long projectId) {
        String channelName = "project:" + projectId + ":edit";
        activeUserCount.computeIfAbsent(projectId, k -> new AtomicInteger(0)).incrementAndGet();

        if (topics.containsKey(channelName)) {
            log.debug("Another user joined project {}, current active: {}",
                    projectId, activeUserCount.get(projectId).get());
            return;
        }

        ChannelTopic topic = new ChannelTopic(channelName);
        container.addMessageListener(redisSubscriber, topic);
        topics.put(channelName, topic);

        log.info("Subscribed to {}, active users = {}",
                channelName, activeUserCount.get(projectId).get());
    }

    public synchronized void unsubscribe(Long projectId) {
        String channelName = "project:" + projectId + ":edit";
        AtomicInteger count = activeUserCount.get(projectId);

        if (count == null) {
            log.warn("unsubscribe called but project {} not found in activeUserCount", projectId);
            return;
        }

        int remaining = count.decrementAndGet();

        if (remaining <= 0) {
            // 모든 사용자가 나감 -> Redis 구독 해제
            ChannelTopic topic = topics.remove(channelName);
            if (topic != null) {
                container.removeMessageListener(redisSubscriber, topic);
                log.info("Unsubscribed from {} (no active users remaining)", channelName);
            }
            activeUserCount.remove(projectId);
        } else {
            log.info("User left project {}, remaining active users = {}", projectId, remaining);
        }
    }
}
