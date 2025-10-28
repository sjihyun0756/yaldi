package com.yaldi.global.security.oauth2.user;

import com.yaldi.domain.user.entity.Provider;

import java.util.Map;

public class OAuth2UserInfoFactory {

    public static OAuth2UserInfo getOAuth2UserInfo(String registrationId, Map<String, Object> attributes) {
        if (registrationId.equalsIgnoreCase(Provider.GOOGLE.getValue())) {
            return new GoogleOAuth2UserInfo(attributes);
        }
        // 추후 GITHUB, SSAFY 추가 가능
        throw new IllegalArgumentException("Unsupported provider: " + registrationId);
    }
}
