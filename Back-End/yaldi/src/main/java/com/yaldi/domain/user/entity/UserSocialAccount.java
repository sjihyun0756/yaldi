package com.yaldi.domain.user.entity;

import com.yaldi.global.common.BaseRDBEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "user_social_accounts")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserSocialAccount extends BaseRDBEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "social_account_key")
    private Integer socialAccountKey;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_key", nullable = false)
    private User user;

    @Convert(converter = ProviderConverter.class)
    @Column(name = "provider", length = 50, nullable = false)
    private Provider provider;

    @Column(name = "provider_user_id", length = 255, nullable = false)
    @Builder.Default
    private String providerUserId = "";

    // 연관관계 편의 메서드
    public void setUser(User user) {
        if (this.user != null) {
            this.user.getSocialAccounts().remove(this);
        }
        this.user = user;
        if (user != null) {
            user.getSocialAccounts().add(this);
        }
    }
}
