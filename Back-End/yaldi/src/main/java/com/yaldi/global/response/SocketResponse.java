package com.yaldi.global.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class SocketResponse<T> {
    private String status;   // success / error
    private String message;  // 설명 or errormessage
    private T data;          // payload
}
