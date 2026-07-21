package com.example.qlksbackend.exception;

import com.example.qlksbackend.dto.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.LockedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Chuan hoa loi tra ve theo dung cac ma thong bao dung chung (Phan 4 - QLKS_SRS.docx).
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ApiResponse<Object>> handleApiException(ApiException ex) {
        return ResponseEntity.badRequest().body(ApiResponse.error(ex.getMessage(), ex.getCode()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Object>> handleValidation(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(fe -> fe.getDefaultMessage())
                .orElse("Du lieu khong hop le, vui long kiem tra lai.");
        return ResponseEntity.badRequest().body(ApiResponse.error(message, "MSG02"));
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiResponse<Object>> handleBadCredentials(BadCredentialsException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error("Ten dang nhap hoac mat khau khong dung.", "MSG02"));
    }

    @ExceptionHandler(DisabledException.class)
    public ResponseEntity<ApiResponse<Object>> handleDisabled(DisabledException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(ApiResponse.error("Tai khoan da bi khoa, vui long lien he Admin.", "MSG02"));
    }

    /**
     * QUAN TRONG: CustomUserDetailsService dat ca "enabled" va "accountNonLocked" = false
     * khi tai khoan bi khoa. Spring Security kiem tra accountNonLocked TRUOC enabled, nen
     * voi tai khoan bi khoa, loi thuc te nem ra la LockedException (khong phai DisabledException).
     * Neu thieu handler nay, request se roi vao handleGeneric() -> tra ve nham loi 500.
     * (Phat hien khi viet test case dang nhap voi tai khoan bi khoa - Task Breakdown Ngay 2, dong 6)
     */
    @ExceptionHandler(LockedException.class)
    public ResponseEntity<ApiResponse<Object>> handleLocked(LockedException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(ApiResponse.error("Tai khoan da bi khoa, vui long lien he Admin.", "MSG02"));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Object>> handleGeneric(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error("Da xay ra loi he thong, vui long thu lai sau.", "MSG_SYS"));
    }
}
