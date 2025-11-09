package com.yaldi.domain.version.support;

import com.yaldi.domain.version.dto.RelationSchema;
import com.yaldi.domain.version.dto.TableSchema;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.stream.Collectors;

/**
 * 스키마 위상 정렬 전문 클래스
 * - FK 의존성 기반 테이블 순서 결정
 * - 순환 참조 감지
 */
@Slf4j
@Component
public class SchemaTopologySorter {

    /**
     * 위상 정렬 (테이블 의존성 순서)
     * FK 관계를 고려하여 부모 테이블이 먼저 오도록 정렬
     */
    public List<TableSchema> topologicalSort(
            List<TableSchema> tables,
            List<RelationSchema> relations
    ) {
        // 의존성 그래프 생성
        Map<Long, List<Long>> graph = new HashMap<>();
        Map<Long, Integer> inDegree = new HashMap<>();

        // 모든 테이블 초기화
        for (TableSchema table : tables) {
            if (table.getTableKey() != null) {
                graph.put(table.getTableKey(), new ArrayList<>());
                inDegree.put(table.getTableKey(), 0);
            }
        }

        // FK 관계 그래프 구성
        // toTable -> fromTable (부모 -> 자식)
        for (RelationSchema relation : relations) {
            if (relation.getToTableKey() != null && relation.getFromTableKey() != null) {
                graph.get(relation.getToTableKey()).add(relation.getFromTableKey());
                inDegree.put(relation.getFromTableKey(),
                        inDegree.get(relation.getFromTableKey()) + 1);
            }
        }

        // 위상 정렬 (Kahn's Algorithm)
        Queue<Long> queue = new LinkedList<>();

        // 진입 차수가 0인 노드(부모 테이블)를 큐에 추가
        for (Map.Entry<Long, Integer> entry : inDegree.entrySet()) {
            if (entry.getValue() == 0) {
                queue.offer(entry.getKey());
            }
        }

        List<TableSchema> sortedTables = new ArrayList<>();
        Map<Long, TableSchema> tableMap = tables.stream()
                .filter(t -> t.getTableKey() != null)
                .collect(Collectors.toMap(TableSchema::getTableKey, t -> t));

        while (!queue.isEmpty()) {
            Long tableKey = queue.poll();
            sortedTables.add(tableMap.get(tableKey));

            // 자식 테이블의 진입 차수 감소
            for (Long child : graph.get(tableKey)) {
                inDegree.put(child, inDegree.get(child) - 1);
                if (inDegree.get(child) == 0) {
                    queue.offer(child);
                }
            }
        }

        // 순환 참조 감지
        if (sortedTables.size() != tables.size()) {
            log.warn("순환 참조가 존재할 수 있습니다. 정렬된 테이블: {}, 전체 테이블: {}",
                    sortedTables.size(), tables.size());

            // 정렬되지 않은 테이블들을 뒤에 추가
            Set<Long> sortedKeys = sortedTables.stream()
                    .map(TableSchema::getTableKey)
                    .collect(Collectors.toSet());

            tables.stream()
                    .filter(t -> t.getTableKey() != null && !sortedKeys.contains(t.getTableKey()))
                    .forEach(sortedTables::add);
        }

        return sortedTables;
    }
}
