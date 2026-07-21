package com.example.qlksbackend.controller;

import com.example.qlksbackend.dto.CreateNhanVienRequest;
import com.example.qlksbackend.dto.LoginRequest;
import com.example.qlksbackend.dto.LoginResponse;
import com.example.qlksbackend.dto.ProfileResponse;
import com.example.qlksbackend.dto.RegisterRequest;
import com.example.qlksbackend.dto.SoDoPhongResponse;
import com.example.qlksbackend.dto.UpdateProfileRequest;
import com.example.qlksbackend.entity.LoaiPhong;
import com.example.qlksbackend.entity.Role;
import com.example.qlksbackend.entity.TaiKhoan;
import com.example.qlksbackend.entity.TrangThaiTaiKhoan;
import com.example.qlksbackend.repository.LoaiPhongRepository;
import com.example.qlksbackend.repository.TaiKhoanRepository;
import com.example.qlksbackend.security.JwtUtil;
import com.example.qlksbackend.service.AdminService;
import com.example.qlksbackend.service.AuthService;
import com.example.qlksbackend.service.DatPhongService;
import com.example.qlksbackend.service.HoaDonService;
import com.example.qlksbackend.service.PhongService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Test tich hop xac nhan phan quyen Role va @Valid qua toan bo SecurityFilterChain.
 * Dung @SpringBootTest + @AutoConfigureMockMvc de dam bao filter chain hoat dong nhu that.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestPropertySource(locations = "classpath:application-test.properties")
class SecurityAndValidationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private TaiKhoanRepository taiKhoanRepository;
    @MockitoBean
    private LoaiPhongRepository loaiPhongRepository;

    @MockitoBean
    private AuthService authService;
    @MockitoBean
    private AdminService adminService;
    @MockitoBean
    private HoaDonService hoaDonService;
    @MockitoBean
    private DatPhongService datPhongService;
    @MockitoBean
    private PhongService phongService;

    @BeforeEach
    void setup() {
        // Chan DataSeeder tao du lieu mac dinh: gia vo da co Admin va Loai phong.
        TaiKhoan admin = taiKhoan("admin@qlks.com", Role.ADMIN);
        when(taiKhoanRepository.findAll()).thenReturn(List.of(admin));
        when(loaiPhongRepository.count()).thenReturn(1L);

        // JwtAuthFilter + CustomUserDetailsService se load tai khoan tu repository.
        when(taiKhoanRepository.findByTenDangNhap("admin@qlks.com")).thenReturn(Optional.of(admin));
        when(taiKhoanRepository.findByTenDangNhap("letan@qlks.com"))
                .thenReturn(Optional.of(taiKhoan("letan@qlks.com", Role.LETAN)));
        when(taiKhoanRepository.findByTenDangNhap("kh@qlks.com"))
                .thenReturn(Optional.of(taiKhoan("kh@qlks.com", Role.KHACHHANG)));
    }

    private TaiKhoan taiKhoan(String username, Role role) {
        return TaiKhoan.builder()
                .tenDangNhap(username)
                .matKhau("encoded")
                .vaiTro(role)
                .trangThai(TrangThaiTaiKhoan.ACTIVE)
                .tokenVersion(0)
                .build();
    }

    private String bearerToken(String username, Role role) {
        return "Bearer " + jwtUtil.generateToken(username, role.name(), 0);
    }

    /* ===================== PHAN QUYEN ===================== */

    @Test
    void publicEndpoint_KhongCanToken_TraVe200() throws Exception {
        LoginRequest req = new LoginRequest();
        req.setTenDangNhap("admin@qlks.com");
        req.setMatKhau("Admin@123");

        when(authService.login(any())).thenReturn(
                new LoginResponse("token", "admin@qlks.com", Role.ADMIN, 3600000L));

        mockMvc.perform(post("/api/auth/login")
                        .contentType("application/json")
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk());
    }

    @Test
    void adminEndpoint_KhongToken_TraVe401() throws Exception {
        mockMvc.perform(get("/api/admin/nhan-vien"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminEndpoint_KhachHang_TraVe403() throws Exception {
        mockMvc.perform(get("/api/admin/nhan-vien")
                        .header("Authorization", bearerToken("kh@qlks.com", Role.KHACHHANG)))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminEndpoint_LeTan_TraVe403() throws Exception {
        mockMvc.perform(get("/api/admin/nhan-vien")
                        .header("Authorization", bearerToken("letan@qlks.com", Role.LETAN)))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminEndpoint_Admin_TraVe200() throws Exception {
        when(adminService.listNhanVien()).thenReturn(List.of());

        mockMvc.perform(get("/api/admin/nhan-vien")
                        .header("Authorization", bearerToken("admin@qlks.com", Role.ADMIN)))
                .andExpect(status().isOk());
    }

    @Test
    void khachHangEndpoint_KhachHang_TraVe200() throws Exception {
        when(datPhongService.danhSachCuaKhachHang("kh@qlks.com")).thenReturn(List.of());

        mockMvc.perform(get("/api/khach-hang/dat-phong")
                        .header("Authorization", bearerToken("kh@qlks.com", Role.KHACHHANG)))
                .andExpect(status().isOk());
    }

    @Test
    void khachHangEndpoint_LeTan_TraVe403() throws Exception {
        mockMvc.perform(get("/api/khach-hang/dat-phong")
                        .header("Authorization", bearerToken("letan@qlks.com", Role.LETAN)))
                .andExpect(status().isForbidden());
    }

    @Test
    void leTanEndpoint_KhachHang_TraVe403() throws Exception {
        mockMvc.perform(get("/api/le-tan/phong")
                        .header("Authorization", bearerToken("kh@qlks.com", Role.KHACHHANG)))
                .andExpect(status().isForbidden());
    }

    @Test
    void leTanEndpoint_LeTan_TraVe200() throws Exception {
        when(phongService.soDoPhongTheoTang()).thenReturn(new SoDoPhongResponse(java.util.Map.of(), 0));

        mockMvc.perform(get("/api/le-tan/phong")
                        .header("Authorization", bearerToken("letan@qlks.com", Role.LETAN)))
                .andExpect(status().isOk());
    }

    /* ===================== VALIDATION ===================== */

    private RegisterRequest registerRequest(String email, String soDienThoai) {
        RegisterRequest req = new RegisterRequest();
        req.setHoTen("Nguyen Van A");
        req.setEmail(email);
        req.setSoDienThoai(soDienThoai);
        req.setMatKhau("Password1");
        req.setXacNhanMatKhau("Password1");
        req.setCmndCccd("123456789");
        return req;
    }

    @Test
    void register_EmailSaiDinhDang_TraVe400() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType("application/json")
                        .content(objectMapper.writeValueAsString(
                                registerRequest("email-sai", "0900000000"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("MSG02"));
    }

    @Test
    void register_SoDienThoaiSaiDinhDang_TraVe400() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType("application/json")
                        .content(objectMapper.writeValueAsString(
                                registerRequest("kh@qlks.com", "12345"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("MSG02"));
    }

    private CreateNhanVienRequest nhanVienRequest(String email, String soDienThoai) {
        CreateNhanVienRequest req = new CreateNhanVienRequest();
        req.setEmail(email);
        req.setMatKhau("Password1");
        req.setVaiTro(Role.LETAN);
        req.setHoTen("Nhan Vien A");
        req.setSoDienThoai(soDienThoai);
        req.setChucVu("Le tan");
        return req;
    }

    @Test
    void createNhanVien_EmailSaiDinhDang_TraVe400() throws Exception {
        mockMvc.perform(post("/api/admin/nhan-vien")
                        .header("Authorization", bearerToken("admin@qlks.com", Role.ADMIN))
                        .contentType("application/json")
                        .content(objectMapper.writeValueAsString(
                                nhanVienRequest("email-sai", "0900000000"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("MSG02"));
    }

    @Test
    void createNhanVien_SoDienThoaiSaiDinhDang_TraVe400() throws Exception {
        mockMvc.perform(post("/api/admin/nhan-vien")
                        .header("Authorization", bearerToken("admin@qlks.com", Role.ADMIN))
                        .contentType("application/json")
                        .content(objectMapper.writeValueAsString(
                                nhanVienRequest("nv@qlks.com", "12345"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("MSG02"));
    }

    /* ===================== HO SO CA NHAN (/api/auth/me) ===================== */

    @Test
    void hoSoCaNhan_KhongToken_TraVe401() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void hoSoCaNhan_CoToken_TraVe200() throws Exception {
        when(authService.layThongTinCaNhan("kh@qlks.com")).thenReturn(
                new ProfileResponse("Nguyen Van A", "kh@qlks.com", "0912345678", Role.KHACHHANG, "123456789", null));

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", bearerToken("kh@qlks.com", Role.KHACHHANG)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.hoTen").value("Nguyen Van A"));
    }

    @Test
    void capNhatHoSo_HoTenTrong_TraVe400() throws Exception {
        UpdateProfileRequest req = new UpdateProfileRequest();
        req.setHoTen("");
        req.setEmail("kh@qlks.com");
        req.setSoDienThoai("0912345678");

        mockMvc.perform(put("/api/auth/me")
                        .header("Authorization", bearerToken("kh@qlks.com", Role.KHACHHANG))
                        .contentType("application/json")
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("MSG02"));
    }

    @Test
    void capNhatHoSo_KhongToken_TraVe401() throws Exception {
        UpdateProfileRequest req = new UpdateProfileRequest();
        req.setHoTen("Nguyen Van A");
        req.setEmail("kh@qlks.com");
        req.setSoDienThoai("0912345678");

        mockMvc.perform(put("/api/auth/me")
                        .contentType("application/json")
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isUnauthorized());
    }
}
