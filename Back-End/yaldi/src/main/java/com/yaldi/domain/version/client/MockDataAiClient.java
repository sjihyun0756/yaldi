package com.yaldi.domain.version.client;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.time.Duration;
import java.util.Map;

@Slf4j
@Component
public class MockDataAiClient {

    //WebClient는 비동기·논블로킹 방식으로 동시 요청 처리 효율이 높아,
    //외부 API 호출이 많은 환경에 더 적합하기 때문에 RestTemplate방식이 아닌 WebClient 방식을 사용

    private final WebClient webClient;
    private final long timeout;

    public MockDataAiClient(
            @Value("${ai.server.url}") String aiServerUrl,
            @Value("${ai.server.timeout:300000}") long timeout
    ) {
        this.webClient = WebClient.builder()
                .baseUrl(aiServerUrl)
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
        this.timeout = timeout;
    }

    public String generateSql(Map<String, Object> schemaData, Integer rowCount) {

        try {
            // Request Body 생성
            Map<String, Object> requestBody = Map.of(
                    "schemaData", schemaData,
                    "rowCount", rowCount
            );

            // AI 서버 호출 (POST /api/v1/version/mock-data)
            Map<String, Object> response = webClient.post()
                    .uri("/api/v1/version/mock-data")
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block(Duration.ofMillis(timeout));

            if (response == null || !response.containsKey("sql")) {
                throw new RuntimeException("AI 서버 응답이 올바르지 않습니다: sql 필드 없음");
            }

            String sql = (String) response.get("sql");
            log.info("AI 서버 Mock SQL 생성 완료 - SQL 길이: {} bytes", sql.length());
            return sql;

        } catch (WebClientResponseException e) {
            log.error("AI 서버 호출 실패 - Status: {}, Body: {}", e.getStatusCode(), e.getResponseBodyAsString(), e);
            throw new RuntimeException("AI 서버 호출 실패: " + e.getMessage(), e);
        } catch (Exception e) {
            log.error("AI 서버 호출 중 예외 발생", e);
            throw new RuntimeException("AI 서버 호출 중 오류 발생: " + e.getMessage(), e);
        }
    }
}
