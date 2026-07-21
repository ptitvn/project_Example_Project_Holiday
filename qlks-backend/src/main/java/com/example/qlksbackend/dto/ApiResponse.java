package com.example.qlksbackend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * Khung response chuan hoa, dong bo voi bang "Cac mau thong bao dung chung"
 * (Phan 4 - QLKS_SRS.docx): MSG01 (thanh cong), MSG02 (loi validate), v.v.
 */
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class ApiResponse<T> {
    private boolean success;
    private String message;
    private String code;   // vi du: MSG01, MSG02, MSG04, MSG06...
    private T data;

    public static <T> ApiResponse<T> ok(String message, String code, T data) {
        return new ApiResponse<>(true, message, code, data);
    }

    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(true, "Thao tac thuc hien thanh cong!", "MSG01", data);
    }

    public static <T> ApiResponse<T> error(String message, String code) {
        return new ApiResponse<>(false, message, code, null);
    }
}
