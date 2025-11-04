package com.yaldi.domain.version.repository;

import com.yaldi.domain.version.entity.MockData;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MockDataRepository extends JpaRepository<MockData, Long> {

    /**
     * 버전의 Mock Data 목록 조회
     */
    List<MockData> findByVersionKey(Long versionKey);

    /**
     * 버전의 특정 이름 Mock Data 조회
     */
    Optional<MockData> findByVersionKeyAndName(Long versionKey, String name);

    /**
     * 버전의 특정 이름 Mock Data 존재 여부
     */
    boolean existsByVersionKeyAndName(Long versionKey, String name);

    /**
     * 버전의 Mock Data 개수 조회
     */
    long countByVersionKey(Long versionKey);
}
