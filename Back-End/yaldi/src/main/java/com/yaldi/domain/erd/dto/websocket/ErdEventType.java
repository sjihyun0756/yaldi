package com.yaldi.domain.erd.dto.websocket;

/**
 * ERD WebSocket 이벤트 타입
 */
public enum ErdEventType {
    // Table 이벤트
    TABLE_CREATE,
    TABLE_UPDATE,
    TABLE_MOVE,
    TABLE_DELETE,
    TABLE_LOCK,
    TABLE_UNLOCK,

    // Column 이벤트
    COLUMN_CREATE,
    COLUMN_UPDATE,
    COLUMN_DELETE,
    COLUMN_REORDER,

    // Relation 이벤트
    RELATION_CREATE,
    RELATION_UPDATE,
    RELATION_DELETE,

    // 커서 이벤트
    CURSOR_MOVE,

    // 프로젝트 멤버 이벤트
    PROJECT_MEMBER_JOIN,
    PROJECT_MEMBER_LEAVE
}
