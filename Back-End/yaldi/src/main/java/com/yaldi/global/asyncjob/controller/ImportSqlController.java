package com.yaldi.global.asyncjob.controller;

import com.yaldi.global.asyncjob.dto.AsyncJobResponse;
import com.yaldi.global.asyncjob.dto.ImportSqlRequest;
import com.yaldi.global.asyncjob.entity.AsyncJob;
import com.yaldi.global.asyncjob.service.AsyncJobService;
import com.yaldi.global.response.ApiResponse;
import com.yaldi.infra.kafka.dto.ImportSqlEvent;
import com.yaldi.infra.kafka.service.KafkaProducerService;
import com.yaldi.infra.security.util.SecurityUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/projects/{projectKey}/import")
public class ImportSqlController {

    private final AsyncJobService asyncJobService;
    private final KafkaProducerService kafkaProducerService;

    /**
     * SQL 문법 검증 비동기 요청
     */
    @PostMapping("/sql")
    public ApiResponse<?> importSql(
            @PathVariable Long projectKey,
            @RequestBody ImportSqlRequest request
    ) {

        Integer userKey = SecurityUtil.getCurrentUserKey();
        log.info("[SQL 검증 요청] ProjectKey={}, UserKey={}",
                projectKey, userKey);

        // 1️⃣ 비동기 Job 생성
        AsyncJob job = asyncJobService.createJob("IMPORT_VALIDATE", userKey, projectKey);

        // 2️⃣ Kafka 메시지 발행 (AI 서버 검증용 이벤트)
        ImportSqlEvent event = new ImportSqlEvent(
                job.getJobId(),
                projectKey,
                userKey,
                request.getSqlContent()
        );

        kafkaProducerService.sendMessage("async-job-topic", job.getJobId(), event);

        log.info("[Kafka 발행 완료] JobId={}, Topic=async-job-topic", job.getJobId());

        // 3️⃣ 응답 반환 (Job 상태 확인용)
        return ApiResponse.onSuccess(AsyncJobResponse.from(job));
    }

    /**
     * 비동기 Job 상태 조회
     */
    @GetMapping("/job/{jobId}")
    public ApiResponse<?> getJobStatus(@PathVariable String jobId) {
        AsyncJob job = asyncJobService.getJob(jobId);
        return ApiResponse.onSuccess(AsyncJobResponse.from(job));
    }
}

