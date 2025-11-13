package com.yaldi.domain.erd.controller;

import com.yaldi.domain.erd.dto.websocket.*;
import com.yaldi.domain.erd.dto.redis.LockInfo;
import com.yaldi.domain.erd.service.ErdTableService;
import com.yaldi.domain.erd.service.ErdColumnService;
import com.yaldi.domain.erd.service.ErdLockService;
import com.yaldi.domain.user.entity.User;
import com.yaldi.domain.user.repository.UserRepository;
import com.yaldi.infra.websocket.dto.CollaborationEvent;
import com.yaldi.infra.websocket.service.CollaborationBatchService;
import com.yaldi.global.exception.GeneralException;
import com.yaldi.global.response.status.ErrorStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.security.Principal;

/**
 * ERD WebSocket 컨트롤러
 * 클라이언트 → 서버 → Kafka → 다른 클라이언트들
 */
@Controller
@RequiredArgsConstructor
@Slf4j
public class ErdWebSocketController {

    private final ErdTableService erdTableService;
    private final ErdColumnService erdColumnService;
    private final ErdLockService erdLockService;
    private final UserRepository userRepository;
    private final CollaborationBatchService collaborationBatchService;


    /**
     * ERD 테이블 이동 이벤트 처리
     * 클라이언트 → /pub/erd/table/move
     */
    @MessageMapping("/erd/table/move")
    public void handleTableMove(@Payload ErdTableMoveEvent event, Principal principal) {
        log.info("Table move event received: tableKey={}, x={}, y={}",
                event.getTableKey(), event.getXPosition(), event.getYPosition());

        // 1. DB 업데이트
        erdTableService.updatePosition(event.getTableKey(), event.getXPosition(), event.getYPosition());

        // 2. Kafka로 이벤트 전송 (배치 처리)
        ErdEvent erdEvent = ErdEvent.builder()
                .projectKey(getProjectKeyFromTable(event.getTableKey()))
                .sender(principal != null ? principal.getName() : "anonymous")
                .eventType(ErdEventType.TABLE_MOVE)
                .payload(event)
                .build();

        // CollaborationEvent로 래핑
        CollaborationEvent collabEvent = CollaborationEvent.builder()
                .projectId(erdEvent.getProjectKey())
                .sender(erdEvent.getSender())
                .action("ERD_" + erdEvent.getEventType().name())
                .payload(erdEvent)
                .build();

        collaborationBatchService.collectEvent(collabEvent);
    }

    /**
     * 테이블 키로부터 프로젝트 키 조회
     */
    private Long getProjectKeyFromTable(Long tableKey) {
        return erdTableService.getProjectKeyByTableKey(tableKey);
    }


    /**
     * 컬럼 순서 변경 이벤트 처리 (B 타입: WebSocket + DB 저장)
     * 클라이언트 → /pub/erd/column/reorder
     */
    @MessageMapping("/erd/column/reorder")
    public void handleColumnReorder(@Payload ErdColumnReorderEvent event, Principal principal) {
        log.info("Column reorder event received: columnKey={}, order={}",
                event.getColumnKey(), event.getColumnOrder());

        // 1. DB 업데이트
        erdColumnService.updateColumnOrder(event.getColumnKey(), event.getColumnOrder());

        // 2. Kafka로 이벤트 전송 (배치 처리)
        ErdEvent erdEvent = ErdEvent.builder()
                .projectKey(erdColumnService.getProjectKeyByColumnKey(event.getColumnKey()))
                .sender(principal != null ? principal.getName() : "anonymous")
                .eventType(ErdEventType.COLUMN_REORDER)
                .payload(event)
                .build();

        // CollaborationEvent로 래핑
        CollaborationEvent collabEvent = CollaborationEvent.builder()
                .projectId(erdEvent.getProjectKey())
                .sender(erdEvent.getSender())
                .action("ERD_" + erdEvent.getEventType().name())
                .payload(erdEvent)
                .build();

        collaborationBatchService.collectEvent(collabEvent);
    }


    /**
     * 테이블 편집 시작 (잠금) 이벤트 처리 (C 타입: WebSocket + Redis 저장)
     * 클라이언트 → /pub/erd/table/lock
     */
    @MessageMapping("/erd/table/lock")
    public void handleTableLock(@Payload ErdTableLockEvent event, Principal principal) {
        String userEmail = principal != null ? principal.getName() : "anonymous";

        log.info("Table lock event received: tableKey={}, userEmail={}",
                event.getTableKey(), userEmail);

        // 사용자 정보 조회
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new GeneralException(ErrorStatus.USER_NOT_FOUND));

        // Redis에 락 정보 저장 (TTL 30초)
        boolean lockAcquired = erdLockService.lockTable(
                event.getTableKey(),
                userEmail,
                user.getNickname()
        );

        if (!lockAcquired) {
            log.warn("Failed to acquire lock for table {}: already locked", event.getTableKey());
            // TODO: 실패 시 클라이언트에게 알림 (선택적)
            return;
        }

        // Kafka로 이벤트 전송 (다른 사용자에게 알림)
        LockInfo lockInfo = new LockInfo(userEmail, user.getNickname());
        ErdEvent erdEvent = ErdEvent.builder()
                .projectKey(erdTableService.getProjectKeyByTableKey(event.getTableKey()))
                .sender(userEmail)
                .eventType(ErdEventType.TABLE_LOCK)
                .payload(ErdTableLockEvent.builder()
                        .tableKey(event.getTableKey())
                        .userEmail(userEmail)
                        .userName(user.getNickname())
                        .build())
                .build();

        CollaborationEvent collabEvent = CollaborationEvent.builder()
                .projectId(erdEvent.getProjectKey())
                .sender(erdEvent.getSender())
                .action("ERD_" + erdEvent.getEventType().name())
                .payload(erdEvent)
                .build();

        collaborationBatchService.collectEvent(collabEvent);
    }

    /**
     * 테이블 편집 종료 (잠금 해제) 이벤트 처리 (C 타입: WebSocket + Redis 저장)
     * 클라이언트 → /pub/erd/table/unlock
     */
    @MessageMapping("/erd/table/unlock")
    public void handleTableUnlock(@Payload ErdTableUnlockEvent event, Principal principal) {
        String userEmail = principal != null ? principal.getName() : "anonymous";

        log.info("Table unlock event received: tableKey={}, userEmail={}",
                event.getTableKey(), userEmail);

        // Redis 락 삭제
        erdLockService.unlockTable(event.getTableKey(), userEmail);

        // Kafka로 이벤트 전송
        ErdEvent erdEvent = ErdEvent.builder()
                .projectKey(erdTableService.getProjectKeyByTableKey(event.getTableKey()))
                .sender(userEmail)
                .eventType(ErdEventType.TABLE_UNLOCK)
                .payload(ErdTableUnlockEvent.builder()
                        .tableKey(event.getTableKey())
                        .userEmail(userEmail)
                        .build())
                .build();

        CollaborationEvent collabEvent = CollaborationEvent.builder()
                .projectId(erdEvent.getProjectKey())
                .sender(erdEvent.getSender())
                .action("ERD_" + erdEvent.getEventType().name())
                .payload(erdEvent)
                .build();

        collaborationBatchService.collectEvent(collabEvent);
    }

    /**
     * 커서 위치 공유 이벤트 처리 (D 타입: WebSocket Only)
     * 클라이언트 → /pub/erd/cursor
     * DB/Redis 저장 없이 Kafka로만 전송 (완전 휘발성)
     */
    @MessageMapping("/erd/cursor")
    public void handleCursorMove(@Payload ErdCursorEvent event, Principal principal) {
        String userEmail = principal != null ? principal.getName() : "anonymous";

        // 사용자 정보 조회
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new GeneralException(ErrorStatus.USER_NOT_FOUND));

        // DB/Redis 저장 없이 Kafka로만 발행 (휘발성)
        ErdEvent erdEvent = ErdEvent.builder()
                .projectKey(event.getProjectKey())
                .sender(userEmail)
                .eventType(ErdEventType.CURSOR_MOVE)
                .payload(ErdCursorEvent.builder()
                        .projectKey(event.getProjectKey())
                        .userEmail(userEmail)
                        .userName(user.getNickname())
                        .userColor(getUserColor(userEmail)) // 사용자별 색상 (해시 기반)
                        .xPosition(event.getXPosition())
                        .yPosition(event.getYPosition())
                        .build())
                .build();

        CollaborationEvent collabEvent = CollaborationEvent.builder()
                .projectId(erdEvent.getProjectKey())
                .sender(erdEvent.getSender())
                .action("ERD_" + erdEvent.getEventType().name())
                .payload(erdEvent)
                .build();

        collaborationBatchService.collectEvent(collabEvent);
    }

    /**
     * 사용자 이메일 기반으로 고유 색상 생성 (간단한 해시 기반)
     */
    private String getUserColor(String userEmail) {
        // 이메일 해시값을 기반으로 색상 생성
        int hash = userEmail.hashCode();
        String[] colors = {
            "#ff6b6b", "#4ecdc4", "#45b7d1", "#f7b731", "#5f27cd",
            "#00d2d3", "#1dd1a1", "#feca57", "#ee5a6f", "#c44569"
        };
        return colors[Math.abs(hash) % colors.length];
    }

    /**
     * WebSocket 연결 해제 이벤트 리스너
     * Lock 자동 해제 (퇴장 이벤트는 Interceptor에서 처리)
     */
    @EventListener
    public void handleSessionDisconnect(SessionDisconnectEvent event) {
        Principal principal = event.getUser();
        if (principal != null) {
            String userEmail = principal.getName();
            log.info("Releasing locks for disconnected user: {}", userEmail);

            // 해당 사용자가 보유한 모든 락 해제
            erdLockService.releaseAllLocksByUser(userEmail);
        }
    }
}
