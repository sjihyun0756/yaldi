package com.yaldi.infra.redis.schedule;

import com.yaldi.global.util.LockUtil;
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

    // ErdLockService와 동일한 키 패턴 사용
    private static final String LOCK_KEY_PREFIX = "erd:lock:table:";
    private static final String LOCK_OWNER_SUFFIX = ":owner";
    private static final String HEARTBEAT_KEY_PREFIX = "erd:lock:heartbeat:";

    @Scheduled(fixedRate = 15000) // 15초마다 점검
    public void releaseStaleLocks() {
        int cleanedCount = 0;

        // Redis SCAN을 사용하여 락 소유자 키 조회 (KEYS 대신 사용 - non-blocking)
        org.springframework.data.redis.core.ScanOptions scanOptions =
            org.springframework.data.redis.core.ScanOptions.scanOptions()
                .match(LOCK_KEY_PREFIX + "*" + LOCK_OWNER_SUFFIX)
                .count(100) // 한 번에 100개씩 스캔
                .build();

        try (org.springframework.data.redis.core.Cursor<String> cursor =
                redisTemplate.scan(scanOptions)) {

            while (cursor.hasNext()) {
                String ownerKey = cursor.next();

                // ownerKey에서 tableId 추출
                String lockKeyStr = ownerKey.replace(LOCK_OWNER_SUFFIX, "");
                String tableIdStr = lockKeyStr.replace(LOCK_KEY_PREFIX, "");

                try {
                    Long tableId = Long.valueOf(tableIdStr);
                    String heartbeatKey = HEARTBEAT_KEY_PREFIX + tableId;

                    // 하트비트가 살아있으면 skip (여전히 편집 중)
                    Boolean alive = redisTemplate.hasKey(heartbeatKey);
                    if (Boolean.TRUE.equals(alive)) {
                        continue;
                    }

                    // 하트비트가 끊긴 락 강제 해제
                    String owner = (String) redisTemplate.opsForValue().get(ownerKey);
                    if (owner != null) {
                        lockUtil.forceUnlock(tableId, owner);
                        cleanedCount++;
                        log.info("Cleaned stale lock for table {} (owner: {})", tableId, owner);
                    }
                } catch (NumberFormatException e) {
                    log.warn("Invalid table ID format in key: {}", ownerKey);
                }
            }
        } catch (Exception e) {
            log.error("Error during lock cleanup: {}", e.getMessage(), e);
        }

        if (cleanedCount > 0) {
            log.info("Lock cleanup completed: {} stale locks released", cleanedCount);
        }
    }
}
