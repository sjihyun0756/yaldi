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
public class SchemaData {
    private List<TableSchema> tables;
    private List<RelationSchema> relations;
}
