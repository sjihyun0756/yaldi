package com.yaldi.global.security.util;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.util.SerializationUtils;

import java.util.Base64;
import java.util.Optional;

/**
 * HTTP Cookie 관리 유틸리티
 *
 * <p>JWT 토큰을 HttpOnly 쿠키에 저장하여 XSS 공격으로부터 보호합니다.</p>
 */
public class CookieUtil {

    /** Cookie Secure 플래그 활성화 여부 (환경 변수로 설정, 기본값: false) */
    private static boolean secureEnabled = Boolean.parseBoolean(
            System.getenv().getOrDefault("COOKIE_SECURE_ENABLED", "false")
    );

    /**
     * HTTP 응답에 쿠키를 추가합니다.
     * HttpOnly, Secure(환경변수 설정 시) 플래그가 적용됩니다.
     */
    public static void addCookie(HttpServletResponse response, String name, String value, int maxAge) {
        Cookie cookie = new Cookie(name, value);
        cookie.setPath("/");
        cookie.setHttpOnly(true);  // XSS 방어
        cookie.setMaxAge(maxAge);
        cookie.setSecure(secureEnabled);  // HTTPS에서만 전송 (환경변수로 제어)

        response.addCookie(cookie);
    }

    /** 요청에서 특정 이름의 쿠키 조회 */
    public static Optional<Cookie> getCookie(HttpServletRequest request, String name) {
        Cookie[] cookies = request.getCookies();

        // 쿠키가 없는 경우 빈 Optional 반환
        if (cookies != null && cookies.length > 0) {
            for (Cookie cookie : cookies) {
                if (cookie.getName().equals(name)) {
                    return Optional.of(cookie);
                }
            }
        }

        return Optional.empty();
    }

    /** 요청에서 쿠키 값 조회 */
    public static Optional<String> getCookieValue(HttpServletRequest request, String name) {
        return getCookie(request, name)
                .map(Cookie::getValue);
    }

    /** 쿠키 삭제 (MaxAge=0으로 즉시 만료) */
    public static void deleteCookie(HttpServletRequest request, HttpServletResponse response, String name) {
        Cookie[] cookies = request.getCookies();

        if (cookies != null && cookies.length > 0) {
            for (Cookie cookie : cookies) {
                if (cookie.getName().equals(name)) {
                    // 쿠키를 삭제하기 위해 값을 비우고 MaxAge를 0으로 설정
                    cookie.setValue("");
                    cookie.setPath("/");  // 생성 시와 동일한 Path 사용
                    cookie.setMaxAge(0);  // 즉시 만료
                    response.addCookie(cookie);
                }
            }
        }
    }

    /** 객체를 Base64로 직렬화 */
    public static String serialize(Object object) {
        return Base64.getUrlEncoder()
                .encodeToString(SerializationUtils.serialize(object));
    }

    /** Base64 쿠키 값을 객체로 역직렬화 */
    public static <T> T deserialize(Cookie cookie, Class<T> cls) {
        return cls.cast(SerializationUtils.deserialize(
                Base64.getUrlDecoder().decode(cookie.getValue())));
    }
}
