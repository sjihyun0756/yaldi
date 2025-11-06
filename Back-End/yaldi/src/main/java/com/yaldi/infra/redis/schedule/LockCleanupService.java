package com.yaldi.infra.redis.schedule;

import com.yaldi.global.util.LockUtil;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class LockCleanupService {

    private final RedisTemplate<String, Object> redisTemplate;
    private final LockUtil lockUtil;

    @Scheduled(fixedRate = 15000) // 15초마다 점검
    public void releaseStaleLocks() {
        Set<String> keys = redisTemplate.keys("lock:table:*:owner");
        if (keys == null) return;

        for (String ownerKey : keys) {
            String tableId = ownerKey.replace("lock:table:", "").replace(":owner", "");
            String heartbeatKey = "lock:heartbeat:" + tableId;

            Boolean alive = redisTemplate.hasKey(heartbeatKey);
            if (alive != null && alive) continue; // 여전히 편집 중이면 pass

            String owner = (String) redisTemplate.opsForValue().get(ownerKey);
            if (owner != null) {
                lockUtil.forceUnlock(Long.valueOf(tableId), owner);
            }
        }
    }
}
