package com.yaldi.domain.notification.service;

import com.yaldi.domain.notification.dto.NotificationConverter;
import com.yaldi.domain.notification.dto.response.NotificationResponse;
import com.yaldi.domain.notification.entity.Notification;
import com.yaldi.domain.notification.repository.NotificationRepository;
import com.yaldi.domain.notification.sse.SseEmitterManager;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final SseEmitterManager sseEmitterManager;

    /**
     * 알림 생성 및 SSE 푸시
     */
    @Transactional
    public void notifyUser(Integer userKey, String type, String action, String content, Long targetKey) {
        Notification entity = Notification.builder()
                .userKey(userKey)
                .type(type)
                .action(action)
                .content(content)
                .targetKey(targetKey)
                .build();

        notificationRepository.save(entity);
        sseEmitterManager.sendToUser(userKey, entity);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getAllNotifications(Integer userKey) {
        var notifications = notificationRepository.findTop20ByUserKeyOrderByCreatedAtDesc(userKey);
        return NotificationConverter.toResponseList(notifications);
    }
}
