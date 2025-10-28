package com.yaldi.domain.user.repository;

import com.yaldi.domain.user.entity.Provider;
import com.yaldi.domain.user.entity.User;
import com.yaldi.domain.user.entity.UserSocialAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserSocialAccountRepository extends JpaRepository<UserSocialAccount, Integer> {

    /**
     * Provider와 Provider User ID로 소셜 계정 조회
     * OAuth 로그인 시 사용
     */
    Optional<UserSocialAccount> findByProviderAndProviderUserId(Provider provider, String providerUserId);

    /**
     * 특정 사용자의 모든 소셜 계정 조회
     */
    List<UserSocialAccount> findByUser(User user);

    /**
     * 특정 사용자의 특정 Provider 계정 조회
     */
    Optional<UserSocialAccount> findByUserAndProvider(User user, Provider provider);

    /**
     * Provider와 Provider User ID로 소셜 계정 존재 여부 확인
     */
    boolean existsByProviderAndProviderUserId(Provider provider, String providerUserId);

    /**
     * 사용자의 소셜 계정 개수 조회
     */
    long countByUser(User user);
}
