package com.yaldi.domain.erd.dto.websocket.event;

import com.fasterxml.jackson.annotation.JsonTypeName;
import com.yaldi.infra.websocket.dto.WebSocketEvent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

/**
 * 테이블 생성 이벤트 (전체 데이터)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonTypeName("TABLE_CREATED")
public class TableNewEvent implements WebSocketEvent {
    private final String type = "TABLE_NEW";

    private Long tableKey;
    private Long projectKey;
    private String logicalName;
    private String physicalName;
    private BigDecimal xPosition;
    private BigDecimal yPosition;
    private String colorHex;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
}
