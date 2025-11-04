package com.yaldi.domain.agent.entity;

import com.yaldi.global.common.BaseCreateOnlyEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * AgentRequest 엔티티
 */
@Entity
@Table(name = "agent_requests")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AgentRequest extends BaseCreateOnlyEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "request_key")
    private Long requestKey;

    @Column(name = "user_key", nullable = false)
    private Integer userKey;

    @Column(name = "raw_query", columnDefinition = "TEXT", nullable = false)
    private String rawQuery;

    @Column(name = "parsed_intent", length = 50)
    private String parsedIntent;
}
