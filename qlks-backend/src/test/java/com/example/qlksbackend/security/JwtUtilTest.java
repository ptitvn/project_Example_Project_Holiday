package com.example.qlksbackend.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Test JWT utility: sinh token, trich xuat thong tin, kiem tra tokenVersion.
 */
class JwtUtilTest {

    private final JwtUtil jwtUtil = new JwtUtil();

    @BeforeEach
    void setup() {
        ReflectionTestUtils.setField(jwtUtil, "secret", "test-secret-key-must-be-at-least-32-characters-long");
        ReflectionTestUtils.setField(jwtUtil, "expirationMs", 3600000L);
    }

    @Test
    void generateToken_TraVeTokenChuaUsernameVaRole() {
        String token = jwtUtil.generateToken("kh@qlks.com", "KHACHHANG", 0);

        assertThat(jwtUtil.extractUsername(token)).isEqualTo("kh@qlks.com");
        assertThat(jwtUtil.extractRole(token)).isEqualTo("KHACHHANG");
        assertThat(jwtUtil.extractTokenVersion(token)).isEqualTo(0);
    }

    @Test
    void isTokenValid_DungUsernameVaVersion_TraVeTrue() {
        String token = jwtUtil.generateToken("kh@qlks.com", "KHACHHANG", 2);

        assertThat(jwtUtil.isTokenValid(token, "kh@qlks.com", 2)).isTrue();
    }

    @Test
    void isTokenValid_SaiUsername_TraVeFalse() {
        String token = jwtUtil.generateToken("kh@qlks.com", "KHACHHANG", 0);

        assertThat(jwtUtil.isTokenValid(token, "khac@qlks.com", 0)).isFalse();
    }

    @Test
    void isTokenValid_SaiTokenVersion_TraVeFalse() {
        String token = jwtUtil.generateToken("kh@qlks.com", "KHACHHANG", 1);

        assertThat(jwtUtil.isTokenValid(token, "kh@qlks.com", 2)).isFalse();
    }
}
