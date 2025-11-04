package com.yaldi.domain.agent.repository;

import com.yaldi.domain.agent.entity.AgentInteraction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AgentInteractionRepository extends JpaRepository<AgentInteraction, Long> {

    /**
     * 특정 요청의 상호작용 목록 조회 (시간순)
     */
    List<AgentInteraction> findByRequestKeyOrderByCreatedAtAsc(Long requestKey);

    /**
     * 특정 요청의 상호작용 개수 조회
     */
    long countByRequestKey(Long requestKey);
}
