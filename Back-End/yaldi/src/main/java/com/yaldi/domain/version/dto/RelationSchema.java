package com.yaldi.domain.version.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RelationSchema {
    private Long fromTableKey;
    private Long toTableKey;
    private String relationType;
    private String constraintName;
    private String onDeleteAction;
    private String onUpdateAction;
}
