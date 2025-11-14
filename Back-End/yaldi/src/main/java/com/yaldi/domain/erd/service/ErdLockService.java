package com.yaldi.domain.erd.service;

import com.yaldi.domain.erd.dto.redis.LockInfo;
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

    private static final String LOCK_KEY_PREFIX = "erd:lock:table:";
    private static final String LOCK_OWNER_SUFFIX = ":owner";
    private static final String HEARTBEAT_KEY_PREFIX = "erd:lock:heartbeat:";
    private static final long LOCK_TTL_SECONDS = 30L; // 30초 TTL
    private static final long HEARTBEAT_TTL_SECONDS = 10L; // 10초 하트비트

    /**
     * 테이블 편집 시작 (락 획득 - Redisson 분산 락 사용)
     * @return true: 락 획득 성공, false: 이미 다른 사용자가 락을 보유 중
     */
    public boolean lockTable(Long tableKey, String userEmail, String userName) {
        String lockKey = LOCK_KEY_PREFIX + tableKey;
        RLock lock = redissonClient.getLock(lockKey);

        try {
            // Redisson 분산 락 획득 시도 (30초 TTL, 대기 시간 0)
            boolean acquired = lock.tryLock(LOCK_TTL_SECONDS, 0, TimeUnit.SECONDS);

            if (acquired) {
                // 락 소유자 정보 저장
                String ownerKey = lockKey + LOCK_OWNER_SUFFIX;
                LockInfo lockInfo = new LockInfo(userEmail, userName);
                redisTemplate.opsForValue().set(ownerKey, lockInfo, LOCK_TTL_SECONDS, TimeUnit.SECONDS);

                // 하트비트 시작
                publishHeartbeat(tableKey, userEmail);

                log.info("Table {} locked by {} ({})", tableKey, userEmail, userName);
                return true;
            } else {
                log.warn("Table {} is already locked", tableKey);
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
        LockInfo existingLock = (LockInfo) redisTemplate.opsForValue().get(ownerKey);
        if (existingLock != null && existingLock.getUserEmail().equals(userEmail)) {
            // Redisson 락 해제
            RLock lock = redissonClient.getLock(lockKey);
            if (lock.isHeldByCurrentThread()) {
                lock.unlock();
            } else if (lock.isLocked()) {
                lock.forceUnlock();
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
        return (LockInfo) redisTemplate.opsForValue().get(ownerKey);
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
        // Redis에서 패턴으로 락 소유자 키 조회
        var ownerKeys = redisTemplate.keys(LOCK_KEY_PREFIX + "*" + LOCK_OWNER_SUFFIX);
        if (ownerKeys == null || ownerKeys.isEmpty()) {
            return;
        }

        int releasedCount = 0;
        for (String ownerKey : ownerKeys) {
            LockInfo lockInfo = (LockInfo) redisTemplate.opsForValue().get(ownerKey);
            if (lockInfo != null && lockInfo.getUserEmail().equals(userEmail)) {
                // Extract tableKey from ownerKey
                String lockKeyStr = ownerKey.replace(LOCK_OWNER_SUFFIX, "");
                String tableKeyStr = lockKeyStr.replace(LOCK_KEY_PREFIX, "");

                try {
                    Long tableKey = Long.parseLong(tableKeyStr);

                    // Force unlock using Redisson
                    RLock lock = redissonClient.getLock(LOCK_KEY_PREFIX + tableKey);
                    if (lock.isLocked()) {
                        lock.forceUnlock();
                    }

                    // Delete owner info and heartbeat
                    redisTemplate.delete(ownerKey);
                    redisTemplate.delete(HEARTBEAT_KEY_PREFIX + tableKey);

                    releasedCount++;
                    log.info("Released lock {} for disconnected user {}", tableKey, userEmail);
                } catch (NumberFormatException e) {
                    log.warn("Invalid table key format: {}", tableKeyStr);
                }
            }
        }

        if (releasedCount > 0) {
            log.info("Released {} locks for disconnected user {}", releasedCount, userEmail);
        }
    }

    /**
     * Publish heartbeat to maintain lock (called periodically by client)
     */
    public void publishHeartbeat(Long tableKey, String userEmail) {
        String heartbeatKey = HEARTBEAT_KEY_PREFIX + tableKey;
        String ownerKey = LOCK_KEY_PREFIX + tableKey + LOCK_OWNER_SUFFIX;

        // Verify lock ownership before accepting heartbeat
        LockInfo lockInfo = (LockInfo) redisTemplate.opsForValue().get(ownerKey);
        if (lockInfo != null && lockInfo.getUserEmail().equals(userEmail)) {
            redisTemplate.opsForValue().set(heartbeatKey, userEmail, HEARTBEAT_TTL_SECONDS, TimeUnit.SECONDS);
            log.debug("Heartbeat published for table {} by {}", tableKey, userEmail);
        } else {
            log.warn("Heartbeat rejected for table {}: not owned by {}", tableKey, userEmail);
        }
    }

    /**
     * Handle heartbeat refresh request from client
     */
    public void handleHeartbeat(Long tableKey, String userEmail) {
        publishHeartbeat(tableKey, userEmail);
    }

    /**
     * Check if heartbeat is alive for a specific table lock
     */
    public boolean isHeartbeatAlive(Long tableKey) {
        String heartbeatKey = HEARTBEAT_KEY_PREFIX + tableKey;
        return Boolean.TRUE.equals(redisTemplate.hasKey(heartbeatKey));
    }
}
