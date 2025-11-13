package com.yaldi.domain.erd.dto.request;

import com.yaldi.domain.erd.entity.ReferentialActionType;
import com.yaldi.domain.erd.entity.RelationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * ERD 관계 수정 요청 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ErdRelationUpdateRequest {

    private Long fromColumnKey;

    private Long toColumnKey;

    private RelationType relationType;

    private String constraintName;

    private ReferentialActionType onDeleteAction;

    private ReferentialActionType onUpdateAction;
}
