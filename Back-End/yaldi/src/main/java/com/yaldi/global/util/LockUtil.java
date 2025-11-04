package com.yaldi.global.util;

import lombok.RequiredArgsConstructor;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
public class LockUtil {

    private final RedissonClient redissonClient;

    // table 단위 락
    public boolean tryLock(Long tableId) {
        String key = "lock:table:" + tableId;
        RLock lock = redissonClient.getLock(key);

        try {
            // 최대 3초 동안 대기, 10초 후 자동 해제
            return lock.tryLock(3, 10, TimeUnit.MINUTES);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return false;
        }
    }

    // 락 해제
    public void unlock(Long tableId) {
        String key = "lock:table:" + tableId;
        RLock lock = redissonClient.getLock(key);
        if (lock.isHeldByCurrentThread()) {
            lock.unlock();
        }
    }
}
