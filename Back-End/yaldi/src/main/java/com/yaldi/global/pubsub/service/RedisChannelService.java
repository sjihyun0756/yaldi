package com.yaldi.global.pubsub.service;

import com.yaldi.global.pubsub.redis.RedisSubscriber;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.listener.ChannelTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;
import org.springframework.data.redis.listener.adapter.MessageListenerAdapter;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
@Slf4j
public class RedisChannelService {

    private final RedisMessageListenerContainer container;
    private final RedisSubscriber redisSubscriber;

    private final Map<String, ChannelTopic> topics = new ConcurrentHashMap<>();

    public void subscribe(Long projectId) {
        String channelName = "project:" + projectId + ":edit";
        if (topics.containsKey(channelName)) {
            log.info("Already subscribed to {}", channelName);
            return;
        }

        ChannelTopic topic = new ChannelTopic(channelName);
        MessageListenerAdapter adapter = new MessageListenerAdapter(redisSubscriber, "onMessage");
        container.addMessageListener(adapter, topic);
        topics.put(channelName, topic);
    }

    public void unsubscribe(Long projectId) {
        String channelName = "project:" + projectId + ":edit";
        ChannelTopic topic = topics.remove(channelName);
        if (topic != null) {
            container.removeMessageListener(redisSubscriber, topic);
        }
    }
}
