# OAuth URI 설정 가이드

## 두 URI의 차이점

### 1️⃣ GOOGLE_REDIRECT_URI (백엔드 Callback)

```
GOOGLE_REDIRECT_URI=http://localhost:8080/login/oauth2/code/google
```

**역할**: Google → 백엔드 (인증 코드 전달)

**흐름**:
```
Google 인증 완료 → Google이 이 URL로 인증 코드 전송 → Spring Security가 자동 처리
```

**사용처**:
- `application.yml`의 `spring.security.oauth2.client.registration.google.redirect-uri`
- Google Cloud Console의 "승인된 리디렉션 URI"에 등록 필수

**특징**:
- 사용자가 직접 보지 않는 URL
- Spring Security OAuth2가 자동으로 처리
- 백엔드 서버의 엔드포인트

---

### 2️⃣ OAUTH2_REDIRECT_URIS (프론트엔드 Redirect)

```
OAUTH2_REDIRECT_URIS=http://localhost:5173/oauth2/redirect
```

**역할**: 백엔드 → 프론트엔드 (JWT 발급 완료 후)

**흐름**:
```
JWT 생성 완료 → 이 URL로 사용자 리다이렉트 → 프론트엔드가 로그인 완료 처리
```

**사용처**:
- `application.yml`의 `oauth2.authorized-redirect-uris` (커스텀 설정)
- `OAuth2AuthenticationSuccessHandler`에서 사용

**특징**:
- 사용자가 최종적으로 도착하는 프론트엔드 페이지
- JWT 토큰이 HttpOnly 쿠키에 담긴 상태
- 프론트엔드의 URL (포트 5173)

---

## 전체 흐름 다이어그램

```
┌─────────────┐
│ 프론트엔드   │  http://localhost:5173
│ (React/Vue) │
└──────┬──────┘
       │ ① "구글 로그인" 버튼 클릭
       ↓
┌──────────────────────────────────────────────────────────┐
│                                                          │
│  http://localhost:8080/oauth2/authorization/google      │
│  (Spring Security가 자동 생성하는 인증 시작 URL)           │
│                                                          │
└───────────────────────────┬──────────────────────────────┘
                            │ ② 리다이렉트
                            ↓
                    ┌───────────────┐
                    │  Google 로그인 │
                    │      페이지    │
                    └───────┬───────┘
                            │ ③ 사용자 로그인 & 권한 승인
                            ↓
┌──────────────────────────────────────────────────────────┐
│  GOOGLE_REDIRECT_URI (백엔드 Callback)                    │
│  http://localhost:8080/login/oauth2/code/google?code=xxx │
│                                                          │
│  ④ Google이 인증 코드를 이 URL로 전송                      │
│  ⑤ Spring Security가 코드를 Access Token으로 교환         │
│  ⑥ 사용자 정보 조회 (userinfo API)                        │
│  ⑦ DB 저장/업데이트 (CustomOAuth2UserService)            │
│  ⑧ JWT 생성 및 쿠키 저장 (OAuth2AuthenticationSuccessHandler) │
│                                                          │
└───────────────────────────┬──────────────────────────────┘
                            │ ⑨ 리다이렉트 + JWT 쿠키
                            ↓
                    ┌───────────────────┐
                    │  OAUTH2_REDIRECT_URIS (프론트엔드)       │
                    │  http://localhost:5173/oauth2/redirect  │
                    │                                         │
                    │  ⑩ 프론트엔드가 로그인 완료 처리          │
                    │     (JWT는 쿠키에 자동 포함)             │
                    └───────────────────┘
```

---

## Spring Security 기본 패턴

Spring Security OAuth2는 **고정된 URL 패턴**을 사용합니다:

### 인증 시작 URL
```
{baseUrl}/oauth2/authorization/{registrationId}

예시: http://localhost:8080/oauth2/authorization/google
```

### 콜백 URL (GOOGLE_REDIRECT_URI)
```
{baseUrl}/login/oauth2/code/{registrationId}

예시: http://localhost:8080/login/oauth2/code/google
```

⚠️ **주의**: 이 패턴을 변경하면 추가 설정이 필요합니다!

---

## ✅ 권장 설정

### .env
```env
# 백엔드 Callback URL (Google → 백엔드)
# Spring Security 기본 패턴 사용
GOOGLE_REDIRECT_URI=http://localhost:8080/login/oauth2/code/google

# 프론트엔드 Redirect URL (백엔드 → 프론트엔드)
OAUTH2_REDIRECT_URIS=http://localhost:5173/oauth2/redirect
```

### Google Cloud Console 설정

**승인된 리디렉션 URI**에 다음을 추가:
```
http://localhost:8080/login/oauth2/code/google
```

**승인된 JavaScript 원본**에 다음을 추가:
```
http://localhost:8080
http://localhost:5173
```

---

## 프론트엔드 구현 예시

### React/Vue
```javascript
// 구글 로그인 버튼 클릭 시
const handleGoogleLogin = () => {
  // 백엔드의 OAuth2 인증 시작 URL로 이동
  window.location.href = 'http://localhost:8080/oauth2/authorization/google';
};

// oauth2/redirect 페이지 (로그인 완료 후 도착)
useEffect(() => {
  // JWT는 이미 쿠키에 저장되어 있음
  // 홈 페이지나 대시보드로 리다이렉트
  router.push('/dashboard');
}, []);
```

---

## 커스텀 경로 사용 (고급)

만약 `/api/oauth2/callback/google` 같은 커스텀 경로를 사용하려면:

### SecurityConfig 추가 설정 필요
```java
@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .oauth2Login(oauth2 -> oauth2
                // 커스텀 경로 설정
                .redirectionEndpoint(redirect -> redirect
                    .baseUri("/api/oauth2/callback/*")
                )
                .userInfoEndpoint(userInfo -> userInfo
                    .userService(customOAuth2UserService)
                )
                .successHandler(oAuth2AuthenticationSuccessHandler)
            );

        return http.build();
    }
}
```

**하지만 이 방식은 복잡하므로 권장하지 않습니다.**

---

## 요약

| URI | 목적 | 예시 |
|-----|------|------|
| **GOOGLE_REDIRECT_URI** | Google → 백엔드 | `http://localhost:8080/login/oauth2/code/google` |
| **OAUTH2_REDIRECT_URIS** | 백엔드 → 프론트엔드 | `http://localhost:5173/oauth2/redirect` |

**핵심**:
- GOOGLE_REDIRECT_URI는 백엔드 엔드포인트 (Spring Security가 처리)
- OAUTH2_REDIRECT_URIS는 프론트엔드 페이지 (사용자가 최종 도착)
