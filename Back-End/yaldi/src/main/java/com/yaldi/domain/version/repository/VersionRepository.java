package com.yaldi.domain.version.repository;

import com.yaldi.domain.version.entity.DesignVerificationStatus;
import com.yaldi.domain.version.entity.Version;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VersionRepository extends JpaRepository<Version, Long> {

    /**
     * 프로젝트의 버전 목록 조회 (최신순)
     */
    List<Version> findByProjectKeyOrderByCreatedAtDesc(Long projectKey);

    /**
     * 프로젝트의 공개 버전 목록 조회
     */
    List<Version> findByProjectKeyAndIsPublicTrueOrderByCreatedAtDesc(Long projectKey);

    /**
     * 특정 검증 상태의 버전 조회
     */
    List<Version> findByDesignVerificationStatus(DesignVerificationStatus status);

    /**
     * 프로젝트의 특정 검증 상태 버전 조회
     */
    List<Version> findByProjectKeyAndDesignVerificationStatus(Long projectKey, DesignVerificationStatus status);

    /**
     * 프로젝트의 버전 개수 조회
     */
    long countByProjectKey(Long projectKey);
}
