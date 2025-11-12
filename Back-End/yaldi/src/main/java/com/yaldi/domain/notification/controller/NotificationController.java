package com.yaldi.domain.notification.controller;

import com.yaldi.domain.notification.service.NotificationService;
import com.yaldi.global.response.ApiResponse;
import com.yaldi.infra.security.util.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    /**
     * 알림 목록 조회
     */
    @GetMapping
    public ApiResponse<?> getAll() {
        return ApiResponse.onSuccess(notificationService.getAllNotifications(SecurityUtil.getCurrentUserKey()));
    }
}
