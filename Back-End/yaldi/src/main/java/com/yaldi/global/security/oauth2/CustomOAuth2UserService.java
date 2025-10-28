package com.yaldi.global.security.oauth2;

import com.yaldi.domain.user.entity.Provider;
import com.yaldi.domain.user.entity.User;
import com.yaldi.domain.user.entity.UserSocialAccount;
import com.yaldi.domain.user.repository.UserRepository;
import com.yaldi.domain.user.repository.UserSocialAccountRepository;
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

    private final UserRepository userRepository;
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
            user = registerNewUser(oAuth2UserInfo, provider);
            log.info("New user registered: {}", user.getEmail());
        }

        return new CustomOAuth2User(
                user.getUserKey(),
                user.getEmail(),
                user.getNickname(),
                oAuth2User.getAttributes()
        );
    }

    private User registerNewUser(OAuth2UserInfo oAuth2UserInfo, Provider provider) {
        // 사용자 생성
        User user = User.builder()
                .email(oAuth2UserInfo.getEmail())
                .nickname(generateUniqueNickname(oAuth2UserInfo.getName()))
                .build();
        user = userRepository.save(user);

        // 소셜 계정 연동
        UserSocialAccount socialAccount = UserSocialAccount.builder()
                .user(user)
                .provider(provider)
                .providerUserId(oAuth2UserInfo.getProviderId())
                .build();
        socialAccountRepository.save(socialAccount);

        return user;
    }

    /**
     * 중복되지 않는 닉네임 생성
     */
    private String generateUniqueNickname(String baseName) {
        if (baseName == null || baseName.isEmpty()) {
            baseName = "User";
        }

        // 10자 제한
        String nickname = baseName.substring(0, Math.min(baseName.length(), 10));

        // 중복 체크
        if (!userRepository.existsByNickname(nickname)) {
            return nickname;
        }

        // 중복일 경우 숫자 붙이기
        int suffix = 1;
        while (true) {
            String numberedNickname = nickname.substring(0, Math.min(nickname.length(), 7)) + suffix;
            if (!userRepository.existsByNickname(numberedNickname)) {
                return numberedNickname;
            }
            suffix++;
        }
    }
}
