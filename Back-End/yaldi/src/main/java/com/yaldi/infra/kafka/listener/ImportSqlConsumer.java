package com.yaldi.infra.kafka.listener;

import com.yaldi.global.asyncjob.enums.AsyncJobStatus;
import com.yaldi.global.asyncjob.service.AsyncJobService;
import com.yaldi.infra.kafka.dto.ImportSqlEvent;
import java.time.OffsetDateTime;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Slf4j
@Service
@RequiredArgsConstructor
public class ImportSqlConsumer {

    private final AsyncJobService asyncJobService;
    private final WebClient webClient;  // AI 서버 호출용

    private static final String AI_VALIDATE_URL = "http://ai-server:8080/api/v1/erd/validate-import";

    @KafkaListener(
            topics = "async-job-topic",
            groupId = "yaldi-async-group",
            containerFactory = "importSqlKafkaListenerContainerFactory"
    )
    public void consume(ImportSqlEvent event) {
        log.info("[Kafka 수신] SQL 검증 Job 수신 - JobId: {}", event.getJobId());

        try {
            asyncJobService.updateStatus(event.getJobId(), AsyncJobStatus.PROCESSING);

            // AI 서버에 SQL 검증 요청
            String result = webClient.post()
                    .uri(AI_VALIDATE_URL)
                    .bodyValue(Map.of(
                            "requestKey", event.getJobId(),
                            "userKey", event.getUserKey(),
                            "projectKey", event.getProjectKey(),
                            "sqlContent", event.getSqlContent(),
                            "timestamp", OffsetDateTime.now().toString()
                    ))
                    .retrieve()
                    .bodyToMono(String.class)
                    .block(); // 비동기 job 내에서만 block 사용

            log.info("[AI 검증 완료] JobId: {}, Result: {}", event.getJobId(), result);

            asyncJobService.updateStatus(event.getJobId(), AsyncJobStatus.COMPLETED);

        } catch (Exception e) {
            log.error("[AI 검증 실패] JobId: {}, 이유: {}", event.getJobId(), e.getMessage());
            asyncJobService.failJob(event.getJobId(), e.getMessage());
        }
    }
}

