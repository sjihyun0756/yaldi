package com.yaldi.domain.notification.repository;

import com.yaldi.domain.notification.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    /**
     * 사용자의 알림 목록 조회 (최신순)
     */
    List<Notification> findByUserKeyOrderByCreatedAtDesc(Integer userKey);

    /**
     * 사용자의 읽지 않은 알림 목록 조회
     */
    List<Notification> findByUserKeyAndReadAtIsNullOrderByCreatedAtDesc(Integer userKey);

    /**
     * 사용자의 읽지 않은 알림 개수
     */
    long countByUserKeyAndReadAtIsNull(Integer userKey);

    List<Notification> findTop20ByUserKeyOrderByCreatedAtDesc(Integer userKey);

    /**
     * 특정 타입의 알림 조회
     */
    List<Notification> findByUserKeyAndTypeOrderByCreatedAtDesc(Integer userKey, String type);

    /**
     * 특정 타겟의 알림 조회
     */
    List<Notification> findByTargetKey(Long targetKey);
}
