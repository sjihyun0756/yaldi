package com.yaldi.domain.erd.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.yaldi.domain.erd.dto.redis.LockInfo;
import com.yaldi.global.exception.GeneralException;
import com.yaldi.global.response.status.ErrorStatus;
import com.yaldi.infra.security.util.SecurityUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

/**
 * ERD 락 서비스 (Redisson 분산 락 + 하트비트)
 * C 타입: WebSocket + Redis 저장 (일시적 상태)
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ErdLockService {

    private final RedissonClient redissonClient;
    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper;

    private static final String LOCK_KEY_PREFIX = "erd:lock:table:";
    private static final String LOCK_OWNER_SUFFIX = ":owner";
    private static final String HEARTBEAT_KEY_PREFIX = "erd:lock:heartbeat:";
    private static final long LOCK_TTL_SECONDS = 30L; // 30초 TTL
    private static final long HEARTBEAT_TTL_SECONDS = 10L; // 10초 하트비트

    /**
     * 테이블 편집 시작 (락 획득 - Redisson 분산 락 사용)
     *
     * Race Condition 방지 전략:
     * 1. Redisson의 tryLock()이 원자적으로 락 획득을 보장
     * 2. 락 획득 성공 후에만 소유자 정보 저장 (순서 보장)
     * 3. 락 획득 실패 시 ownerKey는 정보 제공 목적으로만 사용
     *
     * @return true: 락 획득 성공, false: 이미 다른 사용자가 락을 보유 중
     */
    public boolean lockTable(Long tableKey, String userEmail, String userName) {
        String lockKey = LOCK_KEY_PREFIX + tableKey;
        String ownerKey = lockKey + LOCK_OWNER_SUFFIX;

        RLock lock = redissonClient.getLock(lockKey);

        try {
            // Redisson 분산 락 획득 시도 (30초 TTL, 대기 시간 0)
            // tryLock()은 원자적으로 작동하므로 Race Condition 없음
            boolean acquired = lock.tryLock(0, LOCK_TTL_SECONDS, TimeUnit.SECONDS);

            if (acquired) {
                // 락 획득 성공 - 소유자 정보 저장
                // 이 시점에는 이미 Redisson 락을 획득한 상태이므로 안전
                LockInfo lockInfo = new LockInfo(userEmail, userName);
                redisTemplate.opsForValue().set(ownerKey, lockInfo, LOCK_TTL_SECONDS, TimeUnit.SECONDS);

                // 하트비트 시작
                publishHeartbeat(tableKey, userEmail);

                log.info("Table {} locked by {} ({})", tableKey, userEmail, userName);
                return true;
            } else {
                // 락 획득 실패 - 누가 보유하고 있는지 로깅 (정보 제공 목적)
                LockInfo currentOwner = convertToLockInfo(redisTemplate.opsForValue().get(ownerKey));
                if (currentOwner != null) {
                    log.warn("Table {} is already locked by {} (requested by {})",
                            tableKey, currentOwner.getUserEmail(), userEmail);
                } else {
                    log.warn("Table {} is already locked (requested by {})", tableKey, userEmail);
                }
                return false;
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("Failed to acquire lock for table {}: interrupted", tableKey);
            return false;
        }
    }

    /**
     * 테이블 편집 종료 (락 해제)
     */
    public void unlockTable(Long tableKey, String userEmail) {
        String lockKey = LOCK_KEY_PREFIX + tableKey;
        String ownerKey = lockKey + LOCK_OWNER_SUFFIX;

        // 락 소유자 확인
        LockInfo existingLock = convertToLockInfo(redisTemplate.opsForValue().get(ownerKey));
        if (existingLock != null && existingLock.getUserEmail().equals(userEmail)) {
            // Redisson 락 해제 (예외 처리 추가)
            RLock lock = redissonClient.getLock(lockKey);
            try {
                if (lock.isHeldByCurrentThread()) {
                    lock.unlock();
                } else if (lock.isLocked()) {
                    lock.forceUnlock();
                }
            } catch (Exception e) {
                log.warn("Error unlocking table {}: {}", tableKey, e.getMessage());
            }

            // 락 소유자 정보 및 하트비트 삭제
            redisTemplate.delete(ownerKey);
            redisTemplate.delete(HEARTBEAT_KEY_PREFIX + tableKey);

            log.info("Table {} unlocked by {}", tableKey, userEmail);
        } else {
            log.warn("Cannot unlock table {}: not locked by {}", tableKey, userEmail);
        }
    }

    /**
     * 테이블 락 정보 조회
     */
    public LockInfo getLockInfo(Long tableKey) {
        String ownerKey = LOCK_KEY_PREFIX + tableKey + LOCK_OWNER_SUFFIX;
        Object value = redisTemplate.opsForValue().get(ownerKey);
        return convertToLockInfo(value);
    }

    /**
     * 테이블이 잠겨있는지 확인
     */
    public boolean isLocked(Long tableKey) {
        String lockKey = LOCK_KEY_PREFIX + tableKey;
        RLock lock = redissonClient.getLock(lockKey);
        return lock.isLocked();
    }

    /**
     * 특정 사용자가 락을 보유하고 있는지 확인
     */
    public boolean isLockedByUser(Long tableKey, String userEmail) {
        LockInfo lockInfo = getLockInfo(tableKey);
        return lockInfo != null && lockInfo.getUserEmail().equals(userEmail);
    }

    /**
     * 특정 사용자가 보유한 모든 락 해제
     * WebSocket 연결 해제 시 호출
     */
    public void releaseAllLocksByUser(String userEmail) {
        // Redis SCAN을 사용하여 락 소유자 키 조회 (KEYS 대신 사용 - non-blocking)
        int releasedCount = 0;

        // ScanOptions 설정: 패턴 매칭 + 배치 크기
        org.springframework.data.redis.core.ScanOptions scanOptions =
            org.springframework.data.redis.core.ScanOptions.scanOptions()
                .match(LOCK_KEY_PREFIX + "*" + LOCK_OWNER_SUFFIX)
                .count(100) // 한 번에 100개씩 스캔
                .build();

        // Cursor 기반 스캔 (non-blocking)
        try (org.springframework.data.redis.core.Cursor<String> cursor =
                redisTemplate.scan(scanOptions)) {

            while (cursor.hasNext()) {
                String ownerKey = cursor.next();

                LockInfo lockInfo = convertToLockInfo(redisTemplate.opsForValue().get(ownerKey));
                if (lockInfo != null && lockInfo.getUserEmail().equals(userEmail)) {
                    // ownerKey에서 tableKey 추출
                    String lockKeyStr = ownerKey.replace(LOCK_OWNER_SUFFIX, "");
                    String tableKeyStr = lockKeyStr.replace(LOCK_KEY_PREFIX, "");

                    try {
                        Long tableKey = Long.parseLong(tableKeyStr);

                        // Redisson을 사용하여 강제 락 해제 (예외 처리 추가)
                        RLock lock = redissonClient.getLock(LOCK_KEY_PREFIX + tableKey);
                        try {
                            if (lock.isLocked()) {
                                lock.forceUnlock();
                            }
                        } catch (Exception e) {
                            log.warn("Force unlock failed for table {}: {}", tableKey, e.getMessage());
                        }

                        // 소유자 정보 및 하트비트 삭제
                        redisTemplate.delete(ownerKey);
                        redisTemplate.delete(HEARTBEAT_KEY_PREFIX + tableKey);

                        releasedCount++;
                        log.info("Released lock {} for disconnected user {}", tableKey, userEmail);
                    } catch (NumberFormatException e) {
                        log.warn("Invalid table key format: {}", tableKeyStr);
                    }
                }
            }
        } catch (Exception e) {
            log.error("Error while scanning locks for user {}: {}", userEmail, e.getMessage(), e);
        }

        if (releasedCount > 0) {
            log.info("Released {} locks for disconnected user {}", releasedCount, userEmail);
        }
    }

    /**
     * 하트비트 발행 (락 유지용, 클라이언트가 주기적으로 호출)
     */
    public void publishHeartbeat(Long tableKey, String userEmail) {
        String heartbeatKey = HEARTBEAT_KEY_PREFIX + tableKey;
        String ownerKey = LOCK_KEY_PREFIX + tableKey + LOCK_OWNER_SUFFIX;

        // 하트비트 수락 전 락 소유권 확인
        LockInfo lockInfo = convertToLockInfo(redisTemplate.opsForValue().get(ownerKey));
        if (lockInfo != null && lockInfo.getUserEmail().equals(userEmail)) {
            redisTemplate.opsForValue().set(heartbeatKey, userEmail, HEARTBEAT_TTL_SECONDS, TimeUnit.SECONDS);
            log.debug("Heartbeat published for table {} by {}", tableKey, userEmail);
        } else {
            log.warn("Heartbeat rejected for table {}: not owned by {}", tableKey, userEmail);
        }
    }

    /**
     * 클라이언트의 하트비트 갱신 요청 처리
     */
    public void handleHeartbeat(Long tableKey, String userEmail) {
        publishHeartbeat(tableKey, userEmail);
    }

    /**
     * 특정 테이블 락의 하트비트가 살아있는지 확인
     */
    public boolean isHeartbeatAlive(Long tableKey) {
        String heartbeatKey = HEARTBEAT_KEY_PREFIX + tableKey;
        return Boolean.TRUE.equals(redisTemplate.hasKey(heartbeatKey));
    }

    /**
     * 테이블 Lock 검증 (공통 메서드)
     * @param tableKey 테이블 키
     * @throws GeneralException Lock이 없거나 다른 사용자가 Lock을 보유한 경우
     */
    public void validateTableLock(Long tableKey) {
        String userEmail = SecurityUtil.getCurrentUserEmail();

        if (!isLocked(tableKey)) {
            throw new GeneralException(ErrorStatus.LOCK_ABSENT);
        }

        if (!isLockedByUser(tableKey, userEmail)) {
            throw new GeneralException(ErrorStatus.UNMATCH_WITH_LOCK_OWNER);
        }
    }

    /**
     * Redis에서 가져온 Object를 LockInfo로 변환
     * GenericJackson2JsonRedisSerializer가 LinkedHashMap으로 역직렬화하는 문제 해결
     */
    private LockInfo convertToLockInfo(Object value) {
        if (value == null) {
            return null;
        }

        // 이미 LockInfo 타입이면 그대로 반환
        if (value instanceof LockInfo) {
            return (LockInfo) value;
        }

        // LinkedHashMap 등 다른 타입이면 ObjectMapper로 변환
        try {
            return objectMapper.convertValue(value, LockInfo.class);
        } catch (Exception e) {
            log.error("Failed to convert value to LockInfo: {}", value, e);
            return null;
        }
    }
}
