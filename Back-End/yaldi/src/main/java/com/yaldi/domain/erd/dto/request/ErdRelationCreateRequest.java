package com.yaldi.domain.erd.dto.request;

import com.yaldi.domain.erd.entity.ReferentialActionType;
import com.yaldi.domain.erd.entity.RelationType;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * ERD 관계 생성 요청 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ErdRelationCreateRequest {

    @NotNull(message = "Project key is required")
    private Long projectKey;

    @NotNull(message = "From table key is required")
    private Long fromTableKey;

    private Long fromColumnKey;

    @NotNull(message = "To table key is required")
    private Long toTableKey;

    private Long toColumnKey;

    @NotNull(message = "Relation type is required")
    private RelationType relationType;

    @Builder.Default
    private String constraintName = "";

    @Builder.Default
    private ReferentialActionType onDeleteAction = ReferentialActionType.NO_ACTION;

    @Builder.Default
    private ReferentialActionType onUpdateAction = ReferentialActionType.NO_ACTION;
}
