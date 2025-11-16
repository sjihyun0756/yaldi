package com.yaldi.domain.consultation.dto.ai;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

/**
 * AI 서버로부터 받을 상담 응답 DTO
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ConsultationAiResponse {

    /**
     * AI 답변 텍스트
     */
    @JsonProperty("message")
    private String message;

    /**
     * 적용 가능한 스키마 수정사항
     * [{"action": "ADD_INDEX", "table": "User", "column": "email", ...}, ...]
     */
    @JsonProperty("schema_modifications")
    private List<Map<String, Object>> schemaModifications;

    /**
     * 확신도 (0.0 ~ 1.0)
     */
    @JsonProperty("confidence")
    private Float confidence;

    /**
     * 사용된 Agent 목록
     * ["NormalizationExpert", "IndexStrategyExpert"]
     */
    @JsonProperty("agents_used")
    private List<String> agentsUsed;

    /**
     * 경고 사항
     * ["기존 쿼리 수정 필요", ...]
     */
    @JsonProperty("warnings")
    private List<String> warnings;
}
