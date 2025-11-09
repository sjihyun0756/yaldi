package com.yaldi.domain.version.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ColumnSchema {
    private Long columnKey;
    private String logicalName;
    private String physicalName;
    private String dataType;
    private List<String> dataDetail;
    private Boolean isNullable;
    private Boolean isPrimaryKey;
    private Boolean isForeignKey;
    private Boolean isUnique;
    private Boolean isIncremental;
    private String defaultValue;
    private String comment;
}
