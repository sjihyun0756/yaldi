package com.yaldi.global.security.oauth2;

import com.yaldi.domain.user.Provider;
import com.yaldi.domain.user.entity.User;
import com.yaldi.domain.user.entity.UserSocialAccount;
import com.yaldi.domain.user.repository.UserSocialAccountRepository;
import com.yaldi.domain.user.service.UserRegistrationService;
import com.yaldi.global.security.oauth2.user.CustomOAuth2User;
import com.yaldi.global.security.oauth2.user.OAuth2UserInfo;
import com.yaldi.global.security.oauth2.user.OAuth2UserInfoFactory;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    private final UserRegistrationService userRegistrationService;
    private final UserSocialAccountRepository socialAccountRepository;

    @Override
    @Transactional
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User = super.loadUser(userRequest);

        return processOAuth2User(userRequest, oAuth2User);
    }

    private OAuth2User processOAuth2User(OAuth2UserRequest userRequest, OAuth2User oAuth2User) {
        String registrationId = userRequest.getClientRegistration().getRegistrationId();
        OAuth2UserInfo oAuth2UserInfo = OAuth2UserInfoFactory.getOAuth2UserInfo(
                registrationId,
                oAuth2User.getAttributes()
        );

        // Provider와 ProviderId로 기존 소셜 계정 찾기
        Provider provider = Provider.valueOf(oAuth2UserInfo.getProvider());
        Optional<UserSocialAccount> socialAccountOptional = socialAccountRepository
                .findByProviderAndProviderUserId(provider, oAuth2UserInfo.getProviderId());

        User user;
        if (socialAccountOptional.isPresent()) {
            // 기존 사용자
            user = socialAccountOptional.get().getUser();
            log.info("Existing user logged in: {}", user.getEmail());
        } else {
            // 신규 사용자 등록
            user = userRegistrationService.registerNewOAuth2User(
                    oAuth2UserInfo.getEmail(),
                    oAuth2UserInfo.getName(),
                    provider,
                    oAuth2UserInfo.getProviderId()
            );
            log.info("New user registered: {}", user.getEmail());
        }

        return new CustomOAuth2User(
                user.getUserKey(),
                user.getEmail(),
                user.getNickname(),
                oAuth2User.getAttributes()
        );
    }
}
