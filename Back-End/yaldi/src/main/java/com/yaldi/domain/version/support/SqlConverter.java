package com.yaldi.domain.version.support;

import com.yaldi.domain.version.dto.ColumnSchema;
import com.yaldi.domain.version.dto.RelationSchema;
import com.yaldi.domain.version.dto.TableSchema;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.datafaker.Faker;
import org.springframework.stereotype.Component;

import java.text.SimpleDateFormat;
import java.util.*;
import java.util.stream.Collectors;


@Slf4j
@Component
@RequiredArgsConstructor
public class SqlConverter {

    private final MockDataValueGenerator valueGenerator;

    /**
     * INSERT 문 생성
     */
    public String generateInsertStatements(
            TableSchema table,
            List<RelationSchema> relations,
            int rowCount,
            Map<Long, List<Object>> generatedPKs,
            Faker faker
    ) {
        StringBuilder sql = new StringBuilder();

        // 테이블 주석
        sql.append("-- ").append(table.getLogicalName())
                .append(" (").append(table.getPhysicalName()).append(")\n");

        // INSERT 문 시작
        sql.append("INSERT INTO ").append(table.getPhysicalName()).append(" (");

        String columnNames = table.getColumns().stream()
                .map(ColumnSchema::getPhysicalName)
                .collect(Collectors.joining(", "));
        sql.append(columnNames).append(") VALUES\n");

        // 데이터 생성
        List<Object> primaryKeys = new ArrayList<>();
        Set<String> uniqueValues = new HashSet<>();

        for (int i = 0; i < rowCount; i++) {
            sql.append("(");

            List<String> values = new ArrayList<>();
            Object pkValue = null;

            for (ColumnSchema column : table.getColumns()) {
                Object value = valueGenerator.generateColumnValue(
                        faker,
                        column,
                        i,
                        table.getTableKey(),
                        relations,
                        generatedPKs,
                        uniqueValues
                );

                if (Boolean.TRUE.equals(column.getIsPrimaryKey())) {
                    pkValue = value;
                }

                values.add(toSqlValue(value, column.getDataType()));
            }

            if (pkValue != null) {
                primaryKeys.add(pkValue);
            }

            sql.append(String.join(", ", values));
            sql.append(")");

            if (i < rowCount - 1) {
                sql.append(",\n");
            } else {
                sql.append(";\n");
            }
        }

        // 생성된 PK 저장
        if (table.getTableKey() != null) {
            generatedPKs.put(table.getTableKey(), primaryKeys);
        }

        return sql.toString();
    }

    /**
     * SQL 값으로 변환
     */
    public String toSqlValue(Object value, String dataType) {
        if (value == null) {
            return "NULL";
        }

        String upperDataType = dataType.toUpperCase();

        switch (upperDataType) {
            case "VARCHAR":
            case "TEXT":
            case "CHAR":
            case "LONGTEXT":
            case "MEDIUMTEXT":
            case "TINYTEXT":
            case "JSON":
            case "ENUM":
            case "SET":
                // SQL injection 방지를 위한 이스케이핑
                String escaped = value.toString()
                        .replace("\\", "\\\\")  // 백슬래시
                        .replace("'", "''")      // 작은따옴표
                        .replace("\n", "\\n")    // 줄바꿈
                        .replace("\r", "\\r");   // 캐리지 리턴
                return "'" + escaped + "'";

            case "DATE":
                if (value instanceof Date) {
                    SimpleDateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd");
                    return "'" + dateFormat.format(value) + "'";
                }
                return "'" + value.toString() + "'";

            case "TIMESTAMP":
            case "DATETIME":
                if (value instanceof Date) {
                    SimpleDateFormat timestampFormat = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
                    return "'" + timestampFormat.format(value) + "'";
                }
                return "'" + value.toString() + "'";

            case "TIME":
                return "'" + value.toString() + "'";

            case "BOOLEAN":
            case "BOOL":
            case "BIT":
                if (value instanceof Boolean) {
                    return ((Boolean) value) ? "TRUE" : "FALSE";
                }
                return value.toString().toUpperCase();

            default:
                return value.toString();
        }
    }
}
