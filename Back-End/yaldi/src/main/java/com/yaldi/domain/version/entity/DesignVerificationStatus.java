package com.yaldi.domain.version.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * 디자인 검증 상태
 *
 * DB ENUM Type: design_verification_status_type (00_init.sql에 정의됨)
 */
@Getter
@RequiredArgsConstructor
public enum DesignVerificationStatus {
    QUEUED("QUEUED"),
    RUNNING("RUNNING"),
    SUCCESS("SUCCESS"),
    WARNING("WARNING"),
    FAILED("FAILED"),
    CANCELED("CANCELED");

    private final String value;
}
