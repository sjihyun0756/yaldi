package com.yaldi.global.config;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.yaldi.global.pubsub.redis.RedisSubscriber;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.connection.RedisStandaloneConfiguration;
import org.springframework.data.redis.connection.lettuce.LettuceConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.listener.ChannelTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;
import org.springframework.data.redis.listener.adapter.MessageListenerAdapter;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.StringRedisSerializer;

/**
 * Redis 연결 및 RedisTemplate 설정
 *
 * <h3>Redis 사용 목적</h3>
 * <p>JWT Refresh Token을 저장하여 다음을 달성합니다:</p>
 * <ul>
 *   <li><strong>병목현상 완화:</strong> RDB 대신 In-Memory 저장소 사용으로 빠른 조회</li>
 *   <li><strong>TTL 자동 관리:</strong> 만료된 토큰 자동 삭제</li>
 *   <li><strong>로그아웃 지원:</strong> 토큰 즉시 무효화 가능</li>
 * </ul>
 *
 * <h3>Lettuce vs Jedis</h3>
 * <p>Lettuce를 사용하는 이유:</p>
 * <ul>
 *   <li>비동기/논블로킹 I/O 지원 (Netty 기반)</li>
 *   <li>Thread-safe한 연결 관리</li>
 *   <li>Spring Boot 2.x 이상 기본 클라이언트</li>
 *   <li>Connection Pool 자동 관리</li>
 * </ul>
 *
 * <h3>설정 구조</h3>
 * <pre>
 * application.yml:
 *   spring.data.redis.host: localhost
 *   spring.data.redis.port: 6379
 *   spring.data.redis.password: redis
 * </pre>
 *
 * @author Yaldi Team
 * @version 1.0
 * @see LettuceConnectionFactory
 * @see RedisTemplate
 */
@Configuration
public class RedisConfig {

    /** Redis 서버 호스트 주소 (기본값: localhost) */
    @Value("${spring.data.redis.host}")
    private String host;

    /** Redis 서버 포트 (기본값: 6379) */
    @Value("${spring.data.redis.port}")
    private int port;

    /** Redis 인증 비밀번호 */
    @Value("${spring.data.redis.password}")
    private String password;

    /**
     * Redis 연결 팩토리를 생성합니다.
     *
     * <p>Lettuce 기반의 연결 팩토리를 생성하며, 다음 설정이 적용됩니다:</p>
     * <ul>
     *   <li><strong>Standalone Mode:</strong> 단일 Redis 서버 연결</li>
     *   <li><strong>Connection Pool:</strong> application.yml의 lettuce.pool 설정 적용</li>
     *   <li><strong>인증:</strong> 비밀번호 기반 인증</li>
     * </ul>
     *
     * <p><strong>Production 환경 고려사항:</strong></p>
     * <ul>
     *   <li>Redis Sentinel 또는 Cluster 사용 권장</li>
     *   <li>Connection Pool 크기 조정 필요</li>
     *   <li>네트워크 타임아웃 설정</li>
     * </ul>
     *
     * @return Lettuce 기반 RedisConnectionFactory
     */
    @Bean
    public RedisConnectionFactory redisConnectionFactory() {
        // Standalone 모드 설정
        RedisStandaloneConfiguration config = new RedisStandaloneConfiguration();
        config.setHostName(host);
        config.setPort(port);
        config.setPassword(password);

        // Lettuce Connection Factory 생성
        // application.yml의 lettuce.pool 설정이 자동으로 적용됨
        return new LettuceConnectionFactory(config);
    }

    /**
     * RedisTemplate을 생성하고 설정합니다.
     *
     * <p>RedisTemplate은 Redis 데이터 조작을 위한 고수준 추상화 계층입니다.
     * String 타입의 Key-Value 저장소로 설정됩니다.</p>
     *
     * <h4>직렬화 설정</h4>
     * <p>StringRedisSerializer를 사용하여 다음을 보장합니다:</p>
     * <ul>
     *   <li><strong>가독성:</strong> Redis CLI에서 직접 읽을 수 있는 문자열 형태</li>
     *   <li><strong>호환성:</strong> 다른 애플리케이션과의 데이터 공유 가능</li>
     *   <li><strong>크기:</strong> JDK 직렬화 대비 작은 데이터 크기</li>
     * </ul>
     *
     * <h4>사용 예시</h4>
     * <pre>
     * redisTemplate.opsForValue().set("key", "value");
     * String value = redisTemplate.opsForValue().get("key");
     * </pre>
     *
     * @return 설정된 RedisTemplate<String, String> 인스턴스
     * @see StringRedisSerializer
     */
    @Bean
    public RedisTemplate<String, String> redisTemplate() {
        RedisTemplate<String, String> template = new RedisTemplate<>();
        template.setConnectionFactory(redisConnectionFactory());

        // StringRedisSerializer 사용으로 사람이 읽을 수 있는 형태로 저장
        // (JDK 직렬화를 사용하면 바이너리 형태로 저장되어 가독성 떨어짐)
        StringRedisSerializer serializer = new StringRedisSerializer();

        // Key 직렬화: "refresh_token:123" 형태
        template.setKeySerializer(serializer);

        // Value 직렬화: JWT 토큰 문자열
        template.setValueSerializer(serializer);

        // Hash 자료구조 사용 시 Key/Value 직렬화
        template.setHashKeySerializer(serializer);
        template.setHashValueSerializer(serializer);

        return template;
    }
    @Bean
    public ObjectMapper objectMapper() {
        ObjectMapper objectMapper = new ObjectMapper();
        objectMapper.setSerializationInclusion(JsonInclude.Include.NON_NULL);
        objectMapper.configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
        objectMapper.configure(DeserializationFeature.FAIL_ON_MISSING_CREATOR_PROPERTIES, false);
        return objectMapper;
    }

    @Bean(name = "jsonRedisTemplate")
    public RedisTemplate<String, Object> jsonRedisTemplate(RedisConnectionFactory factory) {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(factory);

        ObjectMapper objectMapper = new ObjectMapper();
        objectMapper.registerModule(new JavaTimeModule());

        GenericJackson2JsonRedisSerializer jsonSerializer = new GenericJackson2JsonRedisSerializer(objectMapper);
        StringRedisSerializer keySerializer = new StringRedisSerializer();

        template.setKeySerializer(keySerializer);
        template.setValueSerializer(jsonSerializer);
        template.setHashKeySerializer(keySerializer);
        template.setHashValueSerializer(jsonSerializer);

        return template;
    }

    @Bean
    public MessageListenerAdapter listenerAdapter(RedisSubscriber subscriber) {
        return new MessageListenerAdapter(subscriber);
    }

    @Bean
    public RedisMessageListenerContainer redisMessageListenerContainer(
            RedisConnectionFactory factory
    ) {
        RedisMessageListenerContainer container = new RedisMessageListenerContainer();
        container.setConnectionFactory(factory);
        return container;
    }

}

