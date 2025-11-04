package com.yaldi.domain.agent.entity;

import com.yaldi.global.common.BaseCreateOnlyEntity;
import io.hypersistence.utils.hibernate.type.json.JsonBinaryType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Type;

import java.util.Map;

/**
 * AgentInteraction 엔티티
 */
@Entity
@Table(name = "agent_interactions")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AgentInteraction extends BaseCreateOnlyEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "agent_interaction_key")
    private Long agentInteractionKey;

    @Column(name = "request_key", nullable = false)
    private Long requestKey;

    @Type(JsonBinaryType.class)
    @Column(name = "response", columnDefinition = "jsonb")
    private Map<String, Object> response;
}
