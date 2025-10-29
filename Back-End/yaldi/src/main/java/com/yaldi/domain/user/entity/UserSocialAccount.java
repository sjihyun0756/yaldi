package com.yaldi.domain.user.entity;

import com.yaldi.domain.user.Provider;
import com.yaldi.domain.user.ProviderConverter;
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

    // userKey getter 편의 메서드 (User 객체 로딩 없이 사용)
    public Integer getUserKey() {
        return user != null ? user.getUserKey() : null;
    }
}
