package com.yaldi.domain.notification.dto.response;

import java.time.OffsetDateTime;

public record NotificationResponse(
        Long notificationKey,
        String type,
        String action,
        String content,
        Long targetKey,
        OffsetDateTime createdAt,
        boolean isRead
) {}
