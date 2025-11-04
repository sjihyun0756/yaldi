package com.yaldi.domain.agent.repository;

import com.yaldi.domain.agent.entity.AgentRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AgentRequestRepository extends JpaRepository<AgentRequest, Long> {

    /**
     * 사용자의 Agent 요청 목록 조회 (최신순)
     */
    List<AgentRequest> findByUserKeyOrderByCreatedAtDesc(Integer userKey);

    /**
     * 특정 Intent의 요청 목록 조회
     */
    List<AgentRequest> findByParsedIntent(String parsedIntent);

    /**
     * 사용자의 Agent 요청 개수 조회
     */
    long countByUserKey(Integer userKey);
}
