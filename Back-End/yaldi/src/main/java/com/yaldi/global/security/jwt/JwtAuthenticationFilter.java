package com.yaldi.global.security.jwt;

import com.yaldi.global.security.util.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Optional;

/**
 * JWT 기반 인증 필터
 *
 * <h3>필터 동작 원리</h3>
 * <p>모든 HTTP 요청에 대해 JWT 토큰을 검증하고, 유효한 경우 Spring Security의
 * SecurityContext에 인증 정보를 설정합니다. 이를 통해 컨트롤러에서 인증된 사용자 정보에 접근할 수 있습니다.</p>
 *
 * <h3>OncePerRequestFilter 사용 이유</h3>
 * <p>Spring의 Filter는 요청당 여러 번 호출될 수 있습니다(forward, include 등).
 * OncePerRequestFilter를 상속하면 요청당 정확히 한 번만 실행됩니다.</p>
 *
 * <h3>병목현상 완화 기여</h3>
 * <p>이 필터는 JWT 서명 검증만 수행하고 <strong>DB 조회를 하지 않습니다</strong>.
 * Access Token은 서버에 저장하지 않으므로, 매 요청마다 DB나 Redis에 접근하지 않고
 * 빠르게 인증 처리가 가능합니다.</p>
 *
 * <h3>실행 흐름</h3>
 * <ol>
 *   <li>요청에서 JWT 추출 (Authorization Header 또는 Cookie)</li>
 *   <li>JWT 서명 및 만료 시간 검증</li>
 *   <li>유효한 경우 SecurityContext에 인증 정보 설정</li>
 *   <li>다음 필터로 요청 전달</li>
 * </ol>
 *
 * <h3>SecurityConfig 설정 예시</h3>
 * <pre>
 * http.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
 * </pre>
 *
 * @author Yaldi Team
 * @version 1.0
 * @see JwtUtil
 * @see OncePerRequestFilter
 * @see SecurityContextHolder
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;

    /**
     * 모든 HTTP 요청에 대해 JWT 인증을 수행합니다.
     *
     * <p>이 메서드는 요청당 한 번만 실행되며, 다음 작업을 수행합니다:</p>
     * <ol>
     *   <li><strong>토큰 추출:</strong> Authorization Header 또는 Cookie에서 JWT 추출</li>
     *   <li><strong>토큰 검증:</strong> 서명 및 만료 시간 검증 (DB 조회 없음)</li>
     *   <li><strong>인증 설정:</strong> 유효한 경우 SecurityContext에 인증 정보 저장</li>
     * </ol>
     *
     * <h4>인증 실패 처리</h4>
     * <p>토큰이 없거나 유효하지 않은 경우에도 예외를 던지지 않고 다음 필터로 전달합니다.
     * 이는 인증이 필요 없는 엔드포인트(공개 API 등)에 대한 접근을 허용하기 위함입니다.
     * 실제 접근 제어는 SecurityConfig의 authorizeHttpRequests에서 처리됩니다.</p>
     *
     * <h4>SecurityContext 설정</h4>
     * <p>인증 정보가 설정되면 컨트롤러에서 다음과 같이 사용할 수 있습니다:</p>
     * <pre>
     * {@code @GetMapping("/api/user/profile")}
     * public UserProfile getProfile(Authentication authentication) {
     *     Integer userKey = (Integer) authentication.getPrincipal();
     *     return userService.getProfile(userKey);
     * }
     * </pre>
     *
     * @param request HTTP 요청 객체 (JWT 토큰 추출용)
     * @param response HTTP 응답 객체 (사용되지 않음)
     * @param filterChain 다음 필터로 요청을 전달하기 위한 체인
     * @throws ServletException 서블릿 처리 중 오류 발생 시
     * @throws IOException I/O 처리 중 오류 발생 시
     */
    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        try {
            // 1. Header 또는 Cookie에서 JWT 추출
            // - Authorization Header: Bearer {token} (모바일/API 클라이언트)
            // - Cookie: accessToken={token} (웹 브라우저)
            Optional<String> jwt = jwtUtil.extractToken(request);

            // 2. JWT가 존재하고 유효한 경우 인증 처리
            if (jwt.isPresent() && jwtUtil.validateToken(jwt.get())) {
                // 3. JWT에서 사용자 식별자 추출 (DB 조회 없음)
                Integer userKey = jwtUtil.getUserKeyFromToken(jwt.get());

                // 4. Spring Security 인증 객체 생성
                // - Principal: userKey (컨트롤러에서 사용)
                // - Credentials: null (JWT 인증에서는 불필요)
                // - Authorities: 빈 리스트 (추후 권한 관리 시 확장 가능)
                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(userKey, null, new ArrayList<>());

                // 5. 요청의 세부 정보 추가 (IP, Session ID 등)
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                // 6. SecurityContext에 인증 정보 저장
                // 이후 필터 및 컨트롤러에서 SecurityContextHolder를 통해 접근 가능
                SecurityContextHolder.getContext().setAuthentication(authentication);
                log.debug("Set authentication for user: {}", userKey);
            }
        } catch (Exception ex) {
            // JWT 처리 중 예외 발생 시 로그만 남기고 계속 진행
            // 인증 실패는 SecurityConfig의 인가 규칙에서 처리됨
            log.error("Could not set user authentication in security context", ex);
        }

        // 7. 다음 필터로 요청 전달 (인증 성공/실패 무관)
        filterChain.doFilter(request, response);
    }
}
