package com.yaldi.domain.notification.service;

import com.yaldi.domain.notification.dto.NotificationConverter;
import com.yaldi.domain.notification.dto.response.NotificationResponse;
import com.yaldi.domain.notification.entity.Notification;
import com.yaldi.domain.notification.repository.NotificationRepository;
import com.yaldi.domain.notification.sse.SseEmitterManager;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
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
    public void notifyUser(Integer userKey, String type, String projectName) {
        Notification entity = Notification.builder()
                .userKey(userKey)
                .type(type)
                .content(projectName)
                .build();

        notificationRepository.save(entity);
        sseEmitterManager.sendToUser(userKey, entity);
    }

    @Transactional
    public Page<NotificationResponse> getAllNotifications(Integer userKey, Pageable pageable) {
        Page<Notification> notificationsPage =
                notificationRepository.findByUserKeyOrderByCreatedAtDesc(userKey, pageable);

        Page<NotificationResponse> response = notificationsPage.map(NotificationConverter::toResponse);

        for (Notification notification : notificationsPage) {
            notification.markAsRead();
        }
        return response;
    }

}
