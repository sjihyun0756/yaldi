package com.yaldi.domain.erd.dto.websocket.event;

import com.fasterxml.jackson.annotation.JsonTypeName;
import com.yaldi.domain.erd.dto.response.ErdRelationResponse;
import com.yaldi.infra.websocket.dto.WebSocketEvent;
import com.yaldi.domain.erd.entity.ReferentialActionType;
import com.yaldi.domain.erd.entity.RelationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Relation create event (full data included)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonTypeName("RELATION_CREATED")
public class RelationNewEvent implements WebSocketEvent {
    private final String type = "RELATION_NEW";

    private Long relationKey;
    private Long fromTableKey;
    private Long fromColumnKey;
    private Long toTableKey;
    private Long toColumnKey;
    private RelationType relationType;
    private String constraintName;
    private ReferentialActionType onDeleteAction;
    private ReferentialActionType onUpdateAction;

    public static RelationNewEvent from(ErdRelationResponse response) {
        return RelationNewEvent.builder()
                .relationKey(response.getRelationKey())
                .fromTableKey(response.getFromTableKey())
                .fromColumnKey(response.getFromColumnKey())
                .toTableKey(response.getToTableKey())
                .toColumnKey(response.getToColumnKey())
                .relationType(response.getRelationType())
                .constraintName(response.getConstraintName())
                .onDeleteAction(response.getOnDeleteAction())
                .onUpdateAction(response.getOnUpdateAction())
                .build();
    }
}
