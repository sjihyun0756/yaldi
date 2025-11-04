package com.yaldi.domain.auth.controller;

import com.yaldi.global.response.ApiResponse;
import com.yaldi.infra.security.jwt.RefreshTokenService;
import com.yaldi.infra.security.util.CookieUtil;
import com.yaldi.infra.security.jwt.JwtUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 인증 관련 API
 *
 * <p>JWT 토큰 갱신, 로그아웃 등 인증 관련 엔드포인트를 제공합니다.</p>
 */
@Tag(name = "Auth", description = "인증 관련 API")
@Slf4j
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final RefreshTokenService refreshTokenService;

    /**
     * 로그아웃
     *
     * <p>다음 작업을 수행합니다:</p>
     * <ol>
     *   <li>Redis에서 Refresh Token 삭제 (즉시 무효화)</li>
     *   <li>쿠키에서 Access Token 및 Refresh Token 삭제</li>
     *   <li>SecurityContext 초기화</li>
     * </ol>
     *
     * <p><strong>주의:</strong> Access Token은 서버에 저장하지 않으므로,
     * 쿠키가 삭제되더라도 토큰 문자열을 복사한 경우 만료 시간까지 기술적으로 유효합니다.
     * 하지만 Refresh Token이 Redis에서 삭제되므로 갱신이 불가능하며,
     * 최대 1시간 후에는 완전히 무효화됩니다.</p>
     */
    @Operation(
        summary = "로그아웃",
        description = "현재 로그인한 사용자를 로그아웃합니다. " +
                      "Redis에서 Refresh Token을 삭제하고, 쿠키를 모두 제거하며, SecurityContext를 초기화합니다."
    )
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<String>> logout(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication) {

        // 1. 현재 인증된 사용자 정보 조회
        if (authentication != null && authentication.isAuthenticated()) {
            Integer userKey = (Integer) authentication.getPrincipal();

            // 2. Redis에서 Refresh Token 삭제 (즉시 무효화)
            refreshTokenService.deleteRefreshToken(userKey);

            log.info("User logged out: userKey={}", userKey);
        }

        // 3. 쿠키 삭제 (생성 시와 동일한 경로로 삭제해야 함)
        CookieUtil.deleteCookie(request, response, JwtUtil.ACCESS_TOKEN_COOKIE_NAME, "/");
        CookieUtil.deleteCookie(request, response, JwtUtil.REFRESH_TOKEN_COOKIE_NAME, "/");

        // 4. SecurityContext 초기화
        SecurityContextHolder.clearContext();

        return ResponseEntity.ok(ApiResponse.onSuccess("로그아웃되었습니다"));
    }
}
