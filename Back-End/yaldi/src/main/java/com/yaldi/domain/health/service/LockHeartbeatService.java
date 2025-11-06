package com.yaldi.domain.health.service;

import com.yaldi.global.exception.GeneralException;
import com.yaldi.global.response.status.ErrorStatus;
import java.util.concurrent.TimeUnit;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class LockHeartbeatService {

    private final RedissonClient redissonClient;
    private final RedisTemplate<String, Object> redisTemplate;

    private static final String LOCK_KEY_PREFIX = "lock:table:";
    private static final String LOCK_OWNER_SUFFIX = ":owner";
    private static final String HEARTBEAT_KEY_PREFIX = "lock:heartbeat:";

    public void handleHeartbeat(Long tableId, String email) {
        String lockKey = LOCK_KEY_PREFIX + tableId;
        String ownerKey = lockKey + LOCK_OWNER_SUFFIX;

        RLock lock = redissonClient.getLock(lockKey);
        if (!lock.isLocked()) {
            log.warn("[HEARTBEAT REJECTED] tableId={}, owner={}, reason=lock not found", tableId, email);
            throw new GeneralException(ErrorStatus.LOCK_ABSENT);
        }

        Object owner = redisTemplate.opsForValue().get(ownerKey);
        if (owner == null || !owner.equals(email)) {
            log.warn("[HEARTBEAT REJECTED] tableId={}, sender={}, actualOwner={}", tableId, email, owner);
            throw new GeneralException(ErrorStatus.UNMATCH_WITH_LOCK_OWNER);
        }

        pubHeartbeat(tableId, email);
    }

    public void pubHeartbeat(Long tableId, String email) {
        String heartbeatKey = HEARTBEAT_KEY_PREFIX + tableId;
        redisTemplate.opsForValue().set(heartbeatKey, email, 10, TimeUnit.SECONDS);
    }
}