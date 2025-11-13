package com.yaldi.domain.erd.dto.websocket;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 테이블 편집 종료 (잠금 해제) 이벤트
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ErdTableUnlockEvent {
    private Long tableKey;
    private String userEmail;
}
