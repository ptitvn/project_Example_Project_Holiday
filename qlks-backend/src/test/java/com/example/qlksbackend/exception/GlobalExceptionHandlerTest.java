package com.example.qlksbackend.exception;

import com.example.qlksbackend.dto.ApiResponse;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.LockedException;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Test case QL02 (Dang nhap): goi API sai quyen / sai mat khau / tai khoan bi khoa phai
 * tra ve dung ma HTTP (401/403), khong roi vao loi 500 chung chung.
 * (Task Breakdown - Ngay 2, dong 6)
 */
class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void saiMatKhau_TraVe401() {
        ResponseEntity<ApiResponse<Object>> res = handler.handleBadCredentials(new BadCredentialsException("sai"));

        assertThat(res.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(res.getBody()).isNotNull();
        assertThat(res.getBody().isSuccess()).isFalse();
    }

    @Test
    void taiKhoanBiKhoa_TraVe403_KhongPhai500() {
        // Day la truong hop de bi bo sot: CustomUserDetailsService khien Spring Security
        // nem LockedException (khong phai DisabledException) khi tai khoan bi khoa.
        ResponseEntity<ApiResponse<Object>> res = handler.handleLocked(new LockedException("bi khoa"));

        assertThat(res.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(res.getBody()).isNotNull();
        assertThat(res.getBody().isSuccess()).isFalse();
        assertThat(res.getBody().getMessage()).containsIgnoringCase("khoa");
    }

    @Test
    void loiNghiepVu_ApiException_TraVe400KemMaLoi() {
        ResponseEntity<ApiResponse<Object>> res =
                handler.handleApiException(new ApiException("Du lieu khong hop le", "MSG02"));

        assertThat(res.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(res.getBody()).isNotNull();
        assertThat(res.getBody().getCode()).isEqualTo("MSG02");
    }
}
