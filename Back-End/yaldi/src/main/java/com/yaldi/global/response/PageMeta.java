package com.yaldi.global.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 페이지네이션 메타 정보
 *
 * <p>리스트 응답에 포함되는 메타 정보를 담는 공통 클래스입니다.</p>
 */
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PageMeta {

    /**
     * 전체 요소 개수
     */
    private Integer totalElements;

    /**
     * totalElements만 포함하는 간단한 메타 정보 생성
     */
    public static PageMeta of(Integer totalElements) {
        return PageMeta.builder()
                .totalElements(totalElements)
                .build();
    }
}
