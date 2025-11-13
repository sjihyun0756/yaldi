package com.yaldi.domain.erd.dto.websocket;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 테이블 편집 시작 (잠금) 이벤트
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ErdTableLockEvent {
    private Long tableKey;
    private String userEmail;
    private String userName;
}
