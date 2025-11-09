package com.yaldi;

import com.yaldi.global.exception.GeneralException;
import com.yaldi.global.response.ApiResponse;
import com.yaldi.global.response.status.ErrorStatus;
import com.yaldi.global.util.LockUtil;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.apache.kafka.shaded.com.google.protobuf.Api;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tables")
@RequiredArgsConstructor
public class TableController {

    private final LockUtil lockUtil;

    @PostMapping("/{tableId}/lock")
    public ApiResponse<?> lock(@PathVariable Long tableId, @RequestParam String email) {
        boolean acquired = lockUtil.tryLock(tableId, email);
        if(!acquired){
            throw new GeneralException(ErrorStatus.LOCK_ALREADY_EXIST);
        }
        return ApiResponse.OK;

    }

    @DeleteMapping("/{tableId}/lock")
    public ApiResponse<?> unlock(@PathVariable Long tableId, @RequestParam String email) {
        lockUtil.unlock(tableId, email);
        return ApiResponse.OK;
    }

    @GetMapping("/{tableId}/lock")
    public ApiResponse<?> getOwner(@PathVariable Long tableId) {
        String owner = lockUtil.getLockOwner(tableId);
        return ApiResponse.onSuccess(owner);
    }
}
