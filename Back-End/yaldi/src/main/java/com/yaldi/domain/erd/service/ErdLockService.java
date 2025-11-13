package com.yaldi.domain.erd.service;

import com.yaldi.domain.erd.dto.redis.LockInfo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

/**
 * ERD 락 서비스 (Redis 기반)
 * C 타입: WebSocket + Redis 저장 (일시적 상태)
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ErdLockService {

    private final RedisTemplate<String, Object> redisTemplate;
    private static final String LOCK_KEY_PREFIX = "erd:lock:table:";
    private static final long LOCK_TTL_SECONDS = 30L; // 30초 TTL

    /**
     * 테이블 편집 시작 (락 획득)
     * @return true: 락 획득 성공, false: 이미 다른 사용자가 락을 보유 중
     */
    public boolean lockTable(Long tableKey, String userEmail, String userName) {
        String lockKey = LOCK_KEY_PREFIX + tableKey;

        // 이미 락이 존재하는지 확인
        LockInfo existingLock = (LockInfo) redisTemplate.opsForValue().get(lockKey);
        if (existingLock != null && !existingLock.getUserEmail().equals(userEmail)) {
            log.warn("Table {} is already locked by {}", tableKey, existingLock.getUserEmail());
            return false;
        }

        // 락 설정 (TTL 30초)
        LockInfo lockInfo = new LockInfo(userEmail, userName);
        redisTemplate.opsForValue().set(lockKey, lockInfo, LOCK_TTL_SECONDS, TimeUnit.SECONDS);
        log.info("Table {} locked by {}", tableKey, userEmail);
        return true;
    }

    /**
     * 테이블 편집 종료 (락 해제)
     */
    public void unlockTable(Long tableKey, String userEmail) {
        String lockKey = LOCK_KEY_PREFIX + tableKey;

        // 락 소유자 확인
        LockInfo existingLock = (LockInfo) redisTemplate.opsForValue().get(lockKey);
        if (existingLock != null && existingLock.getUserEmail().equals(userEmail)) {
            redisTemplate.delete(lockKey);
            log.info("Table {} unlocked by {}", tableKey, userEmail);
        } else {
            log.warn("Cannot unlock table {}: not locked by {}", tableKey, userEmail);
        }
    }

    /**
     * 테이블 락 정보 조회
     */
    public LockInfo getLockInfo(Long tableKey) {
        String lockKey = LOCK_KEY_PREFIX + tableKey;
        return (LockInfo) redisTemplate.opsForValue().get(lockKey);
    }

    /**
     * 테이블이 잠겨있는지 확인
     */
    public boolean isLocked(Long tableKey) {
        String lockKey = LOCK_KEY_PREFIX + tableKey;
        return Boolean.TRUE.equals(redisTemplate.hasKey(lockKey));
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
        // Redis에서 패턴으로 락 키 조회
        var keys = redisTemplate.keys(LOCK_KEY_PREFIX + "*");
        if (keys == null || keys.isEmpty()) {
            return;
        }

        int releasedCount = 0;
        for (String key : keys) {
            LockInfo lockInfo = (LockInfo) redisTemplate.opsForValue().get(key);
            if (lockInfo != null && lockInfo.getUserEmail().equals(userEmail)) {
                redisTemplate.delete(key);
                releasedCount++;
                log.info("Released lock {} for disconnected user {}", key, userEmail);
            }
        }

        if (releasedCount > 0) {
            log.info("Released {} locks for disconnected user {}", releasedCount, userEmail);
        }
    }
}
