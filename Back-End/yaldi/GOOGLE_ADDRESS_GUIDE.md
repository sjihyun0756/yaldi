# Google OAuth에서 주소 정보 얻기

## ⚠️ 중요 사항

1. **Google의 기본 OAuth2 userinfo는 주소를 제공하지 않습니다**
2. **대부분의 사용자는 Google 계정에 주소를 저장하지 않습니다**
3. **주소 정보는 Google People API를 통해서만 접근 가능합니다**

## 권장 방법 ✅

**애플리케이션 내에서 사용자에게 직접 주소를 입력받는 것을 권장합니다.**

OAuth는 인증(Authentication)과 기본 프로필 정보만 얻고,
추가 정보(주소, 전화번호 등)는 서비스 내에서 수집하는 것이 일반적입니다.

---

## 방법 1: Google People API 사용 (복잡)

### 1단계: Google Cloud Console 설정

1. [Google Cloud Console](https://console.cloud.google.com) 접속
2. **APIs & Services** → **Library**
3. **"People API"** 검색 후 활성화

### 2단계: application.yml 수정

```yaml
spring:
  security:
    oauth2:
      client:
        registration:
          google:
            client-id: ${GOOGLE_CLIENT_ID}
            client-secret: ${GOOGLE_CLIENT_SECRET}
            redirect-uri: ${GOOGLE_REDIRECT_URI:http://localhost:8080/login/oauth2/code/google}
            scope:
              - openid
              - email
              - profile
              # 주소 정보 읽기 권한 추가
              - https://www.googleapis.com/auth/user.addresses.read
        provider:
          google:
            authorization-uri: https://accounts.google.com/o/oauth2/v2/auth
            token-uri: https://oauth2.googleapis.com/token
            # People API로 변경 (주소 정보 포함)
            user-info-uri: https://people.googleapis.com/v1/people/me?personFields=names,emailAddresses,addresses
            user-name-attribute: resourceName
```

### 3단계: build.gradle에 의존성 추가

```gradle
dependencies {
    // Google API Client (People API 호출용)
    implementation 'com.google.api-client:google-api-client:2.2.0'
    implementation 'com.google.apis:google-api-services-people:v1-rev20230301-2.0.0'
}
```

### 4단계: OAuth2UserInfo 인터페이스 수정

```java
public interface OAuth2UserInfo {
    String getProviderId();
    String getProvider();
    String getEmail();
    String getName();

    // 주소 정보 추가
    String getAddress();       // 전체 주소
    String getStreetAddress(); // 도로명 주소
    String getCity();          // 시/도
    String getPostalCode();    // 우편번호
    String getCountry();       // 국가
}
```

### 5단계: GoogleOAuth2UserInfo 구현 수정

```java
public class GoogleOAuth2UserInfo implements OAuth2UserInfo {

    private final Map<String, Object> attributes;

    public GoogleOAuth2UserInfo(Map<String, Object> attributes) {
        this.attributes = attributes;
    }

    @Override
    public String getProviderId() {
        // People API는 resourceName 사용
        String resourceName = (String) attributes.get("resourceName");
        return resourceName != null ? resourceName.replace("people/", "") : null;
    }

    @Override
    public String getProvider() {
        return "GOOGLE";
    }

    @Override
    public String getEmail() {
        List<Map<String, Object>> emailAddresses =
            (List<Map<String, Object>>) attributes.get("emailAddresses");

        if (emailAddresses != null && !emailAddresses.isEmpty()) {
            return (String) emailAddresses.get(0).get("value");
        }
        return null;
    }

    @Override
    public String getName() {
        List<Map<String, Object>> names =
            (List<Map<String, Object>>) attributes.get("names");

        if (names != null && !names.isEmpty()) {
            return (String) names.get(0).get("displayName");
        }
        return null;
    }

    @Override
    public String getAddress() {
        List<Map<String, Object>> addresses =
            (List<Map<String, Object>>) attributes.get("addresses");

        if (addresses != null && !addresses.isEmpty()) {
            return (String) addresses.get(0).get("formattedValue");
        }
        return null;
    }

    @Override
    public String getStreetAddress() {
        List<Map<String, Object>> addresses =
            (List<Map<String, Object>>) attributes.get("addresses");

        if (addresses != null && !addresses.isEmpty()) {
            return (String) addresses.get(0).get("streetAddress");
        }
        return null;
    }

    @Override
    public String getCity() {
        List<Map<String, Object>> addresses =
            (List<Map<String, Object>>) attributes.get("addresses");

        if (addresses != null && !addresses.isEmpty()) {
            return (String) addresses.get(0).get("city");
        }
        return null;
    }

    @Override
    public String getPostalCode() {
        List<Map<String, Object>> addresses =
            (List<Map<String, Object>>) attributes.get("addresses");

        if (addresses != null && !addresses.isEmpty()) {
            return (String) addresses.get(0).get("postalCode");
        }
        return null;
    }

    @Override
    public String getCountry() {
        List<Map<String, Object>> addresses =
            (List<Map<String, Object>>) attributes.get("addresses");

        if (addresses != null && !addresses.isEmpty()) {
            return (String) addresses.get(0).get("country");
        }
        return null;
    }
}
```

### 6단계: User 엔티티에 주소 필드 추가

```java
@Entity
@Table(name = "users")
public class User extends BaseRDBEntity {

    // 기존 필드...

    @Column(name = "address")
    private String address;

    @Column(name = "city")
    private String city;

    @Column(name = "postal_code")
    private String postalCode;

    @Column(name = "country")
    private String country;
}
```

### 7단계: CustomOAuth2UserService 수정

```java
private User registerNewUser(OAuth2UserInfo oAuth2UserInfo, Provider provider) {
    User user = User.builder()
            .email(oAuth2UserInfo.getEmail())
            .nickname(generateUniqueNickname(oAuth2UserInfo.getName()))
            .address(oAuth2UserInfo.getAddress())        // 주소 추가
            .city(oAuth2UserInfo.getCity())              // 도시 추가
            .postalCode(oAuth2UserInfo.getPostalCode())  // 우편번호 추가
            .country(oAuth2UserInfo.getCountry())        // 국가 추가
            .build();
    return userRepository.save(user);
}
```

---

## 방법 2: 애플리케이션 내에서 수집 (권장) ✅

### 장점
- 구현이 간단함
- 모든 사용자에게 동일한 UX 제공
- 주소 형식을 통일할 수 있음
- 사용자가 Google에 주소를 입력하지 않아도 됨

### 구현 예시

#### 1. User 프로필 업데이트 API

```java
@RestController
@RequestMapping("/api/v1/user")
@RequiredArgsConstructor
public class UserProfileController {

    private final UserService userService;

    @PatchMapping("/profile/address")
    public ResponseEntity<Void> updateAddress(
            Authentication authentication,
            @RequestBody @Valid AddressUpdateRequest request) {

        Integer userKey = (Integer) authentication.getPrincipal();
        userService.updateAddress(userKey, request);

        return ResponseEntity.ok().build();
    }
}
```

#### 2. AddressUpdateRequest DTO

```java
@Getter
@Setter
public class AddressUpdateRequest {

    @NotBlank(message = "주소는 필수입니다")
    @Size(max = 255)
    private String address;

    @Size(max = 50)
    private String city;

    @Pattern(regexp = "^\\d{5}$", message = "우편번호는 5자리 숫자여야 합니다")
    private String postalCode;

    @Size(max = 50)
    private String country;
}
```

#### 3. 프론트엔드에서 주소 입력 받기

```javascript
// OAuth 로그인 후 주소 입력 화면으로 이동
const updateAddress = async (address) => {
  await fetch('/api/v1/user/profile/address', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(address),
  });
};
```

---

## 비교

| 항목 | People API | 직접 수집 |
|------|-----------|----------|
| 구현 복잡도 | 높음 | 낮음 |
| 사용자 경험 | 불일치 (Google에 주소 있는 사람만) | 일관적 |
| 데이터 품질 | 불확실 | 제어 가능 |
| 추가 비용 | People API 할당량 | 없음 |
| 권한 요청 | 많음 (사용자 거부 가능성 높음) | OAuth 후 자연스럽게 입력 |

## 결론

**추천: 애플리케이션 내에서 주소를 직접 수집하세요.**

OAuth는 인증 및 기본 프로필(이메일, 이름)만 받고,
추가 정보는 사용자가 로그인 후 프로필 설정에서 입력하도록 하는 것이 일반적입니다.

이 방식이 더 간단하고, 모든 사용자에게 동일한 경험을 제공하며,
주소 형식을 애플리케이션 요구사항에 맞게 제어할 수 있습니다.
