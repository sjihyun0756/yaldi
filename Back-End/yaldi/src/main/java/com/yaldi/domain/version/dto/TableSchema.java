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
public class TableSchema {
    private Long tableKey;
    private String logicalName;
    private String physicalName;
    private List<ColumnSchema> columns;
}
