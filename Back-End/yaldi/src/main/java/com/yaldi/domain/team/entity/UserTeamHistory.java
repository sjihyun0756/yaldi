package com.yaldi.domain.team.entity;

import com.yaldi.global.common.BaseAuditEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;

/**
 * UserTeamHistory 엔티티
 */
@Entity
@Table(name = "user_team_history")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserTeamHistory extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_team_history_key")
    private Long userTeamHistoryKey;

    @Column(name = "team_key", nullable = false)
    private Integer teamKey;

    @Column(name = "actor_key", nullable = false)
    private Long actorKey;

    @Column(name = "target_key")
    private Long targetKey;

    @Column(name = "email", length = 255)
    private String email;

    @Convert(converter = UserTeamActionTypeConverter.class)
    @Column(name = "action_type", length = 50, nullable = false)
    private UserTeamActionType actionType;

    @Column(name = "reason", length = 255)
    @Builder.Default
    private String reason = "";

    // 비즈니스 로직
    public boolean isExpired() { // createdAt 기준 3일 후 만료
        return this.getCreatedAt().plusDays(3).isBefore(OffsetDateTime.now());
    }
}
