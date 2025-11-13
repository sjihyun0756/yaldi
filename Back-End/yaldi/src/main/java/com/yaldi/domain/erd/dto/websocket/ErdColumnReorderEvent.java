package com.yaldi.domain.erd.dto.websocket;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 컬럼 순서 변경 이벤트
 * WebSocket으로 전송되는 컬럼 순서 변경 정보
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ErdColumnReorderEvent {
    private Long columnKey;
    private Integer columnOrder;
}
