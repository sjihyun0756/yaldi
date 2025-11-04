package com.yaldi.global.support.util;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class StringUtilsTest {

    @Test
    void sanitize_공백제거() {
        // given
        String input = "  hello world  ";

        // when
        String result = StringUtils.sanitize(input);

        // then
        assertThat(result).isEqualTo("hello world");
    }

    @Test
    void sanitize_개행문자제거() {
        // given
        String input = "hello\nworld\r\ntest";

        // when
        String result = StringUtils.sanitize(input);

        // then
        assertThat(result).isEqualTo("hello world test");
    }

    @Test
    void sanitize_탭문자제거() {
        // given
        String input = "hello\tworld\ttest";

        // when
        String result = StringUtils.sanitize(input);

        // then
        assertThat(result).isEqualTo("hello world test");
    }

    @Test
    void sanitize_연속공백제거() {
        // given
        String input = "hello    world     test";

        // when
        String result = StringUtils.sanitize(input);

        // then
        assertThat(result).isEqualTo("hello world test");
    }

    @Test
    void sanitize_복합처리() {
        // given
        String input = "  hello\n\n  world\r\n\ttest  ";

        // when
        String result = StringUtils.sanitize(input);

        // then
        assertThat(result).isEqualTo("hello world test");
    }

    @Test
    void sanitize_null처리() {
        // given
        String input = null;

        // when
        String result = StringUtils.sanitize(input);

        // then
        assertThat(result).isNull();
    }

    @Test
    void sanitizeOrNull_빈문자열은null() {
        // given
        String input = "   ";

        // when
        String result = StringUtils.sanitizeOrNull(input);

        // then
        assertThat(result).isNull();
    }

    @Test
    void sanitizeNickname_모든공백제거() {
        // given
        String input = "  hello world  ";

        // when
        String result = StringUtils.sanitizeNickname(input);

        // then
        assertThat(result).isEqualTo("helloworld");
    }

    @Test
    void sanitizeNickname_특수문자포함() {
        // given
        String input = "  user\n123\r\n  ";

        // when
        String result = StringUtils.sanitizeNickname(input);

        // then
        assertThat(result).isEqualTo("user123");
    }
}
