package com.yaldi.domain.erd.dto.websocket.event;

import com.fasterxml.jackson.annotation.JsonTypeName;
import com.yaldi.domain.erd.dto.response.ErdColumnResponse;
import com.yaldi.infra.websocket.dto.WebSocketEvent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Column create event (full data included)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonTypeName("COLUMN_CREATED")
public class ColumnNewEvent implements WebSocketEvent {
    private final String type = "COLUMN_NEW";

    private Long columnKey;
    private Long tableKey;
    private String logicalName;
    private String physicalName;
    private String dataType;
    private String[] dataDetail;
    private Boolean isNullable;
    private Boolean isPrimaryKey;
    private Boolean isForeignKey;
    private Boolean isUnique;
    private Boolean isIncremental;
    private String defaultValue;
    private String comment;
    private Integer columnOrder;

    public static ColumnNewEvent from(ErdColumnResponse response) {
        return ColumnNewEvent.builder()
                .columnKey(response.getColumnKey())
                .tableKey(response.getTableKey())
                .logicalName(response.getLogicalName())
                .physicalName(response.getPhysicalName())
                .dataType(response.getDataType())
                .dataDetail(response.getDataDetail())
                .isNullable(response.getIsNullable())
                .isPrimaryKey(response.getIsPrimaryKey())
                .isForeignKey(response.getIsForeignKey())
                .isUnique(response.getIsUnique())
                .isIncremental(response.getIsIncremental())
                .defaultValue(response.getDefaultValue())
                .comment(response.getComment())
                .columnOrder(response.getColumnOrder())
                .build();
    }
}
