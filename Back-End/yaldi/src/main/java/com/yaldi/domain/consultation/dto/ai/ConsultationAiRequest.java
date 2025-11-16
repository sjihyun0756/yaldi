package com.yaldi.domain.consultation.dto.ai;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

/**
 * AI 서버로 보낼 상담 요청 DTO
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConsultationAiRequest {

    /**
     * 프로젝트 키 (로깅용)
     */
    @JsonProperty("project_key")
    private Long projectKey;

    /**
     * 사용자 질문
     */
    @JsonProperty("message")
    private String message;

    /**
     * 현재 스키마 데이터 (프론트에서 추출한 ERD 상태)
     */
    @JsonProperty("schema_data")
    private Map<String, Object> schemaData;

    /**
     * 대화 히스토리 (최근 20턴)
     * [{"role": "user", "content": "..."}, {"role": "assistant", "content": "..."}]
     */
    @JsonProperty("conversation_history")
    private List<ConversationMessage> conversationHistory;

    /**
     * 대화 메시지
     */
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ConversationMessage {
        @JsonProperty("role")
        private String role; // "user" or "assistant"

        @JsonProperty("content")
        private String content;
    }
}
