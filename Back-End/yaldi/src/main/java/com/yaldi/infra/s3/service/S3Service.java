package com.yaldi.infra.s3.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.nio.charset.StandardCharsets;

@Slf4j
@Service
@RequiredArgsConstructor
public class S3Service {

    private final S3Client s3Client;

    @Value("${aws.s3.bucket.name}")
    private String bucketName;

    @Value("${aws.s3.region:ap-northeast-2}")
    private String region;

    /**
     * 파일을 S3에 업로드하고 URL 반환
     *
     * @param directory S3 디렉토리 경로 (예: "mock-data", "images", "static")
     * @param fileName  파일명
     * @param content   파일 내용
     * @return S3 URL
     */
    public String uploadFile(String directory, String fileName, String content) {
        try {
            String key = directory + "/" + fileName;

            PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .contentType("text/plain; charset=utf-8")
                    .build();

            s3Client.putObject(
                    putObjectRequest,
                    RequestBody.fromString(content, StandardCharsets.UTF_8)
            );

            String s3Url = String.format("https://%s.s3.%s.amazonaws.com/%s",
                    bucketName, region, key);

            log.info("S3 업로드 성공: {}", s3Url);

            return s3Url;

        } catch (Exception e) {
            log.error("S3 업로드 실패: {}", e.getMessage(), e);
            throw new RuntimeException("S3 파일 업로드 실패", e);
        }
    }
}
