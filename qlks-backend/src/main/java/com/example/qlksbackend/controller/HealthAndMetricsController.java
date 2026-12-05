package com.example.qlksbackend.controller;

import com.example.qlksbackend.entity.Phong;
import com.example.qlksbackend.entity.TrangThaiDatPhong;
import com.example.qlksbackend.entity.TrangThaiPhong;
import com.example.qlksbackend.repository.DatPhongRepository;
import com.example.qlksbackend.repository.HoaDonRepository;
import com.example.qlksbackend.repository.PhongRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.lang.management.ManagementFactory;
import java.sql.Connection;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * DevOps Observability Endpoints:
 * - GET /api/health  : Docker HEALTHCHECK & Uptime probe (kiem tra ket noi MySQL)
 * - GET /api/metrics : Prometheus scrape endpoint (JVM + Chi so nghiep vu khach san)
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class HealthAndMetricsController {

    private final DataSource dataSource;
    private final PhongRepository phongRepository;
    private final DatPhongRepository datPhongRepository;
    private final HoaDonRepository hoaDonRepository;

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        boolean dbUp = false;
        try (Connection conn = dataSource.getConnection()) {
            dbUp = conn.isValid(2);
        } catch (Exception ignored) {
            dbUp = false;
        }

        long uptimeSec = ManagementFactory.getRuntimeMXBean().getUptime() / 1000L;
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", dbUp ? "UP" : "DOWN");
        body.put("service", "qlks-backend");
        body.put("database", dbUp ? "UP" : "DOWN");
        body.put("uptimeSeconds", uptimeSec);
        body.put("timestamp", Instant.now().toString());

        return ResponseEntity.status(dbUp ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE).body(body);
    }

    @GetMapping(value = "/metrics", produces = "text/plain; version=0.0.4; charset=utf-8")
    public ResponseEntity<String> metrics() {
        Runtime rt = Runtime.getRuntime();
        long memUsed = rt.totalMemory() - rt.freeMemory();
        long memMax = rt.maxMemory();
        long uptimeSec = ManagementFactory.getRuntimeMXBean().getUptime() / 1000L;
        int liveThreads = ManagementFactory.getThreadMXBean().getThreadCount();

        long roomsTotal = 0, roomsAvailable = 0, roomsOccupied = 0, roomsReserved = 0, roomsCleaning = 0;
        long bookingsPending = 0, bookingsActive = 0, invoicesTotal = 0;
        int dbUp = 0;

        try {
            List<Phong> rooms = phongRepository.findAll();
            roomsTotal = rooms.size();
            roomsAvailable = rooms.stream().filter(p -> p.getTrangThai() == TrangThaiPhong.TRONG).count();
            roomsOccupied = rooms.stream().filter(p -> p.getTrangThai() == TrangThaiPhong.DANG_O).count();
            roomsReserved = rooms.stream().filter(p -> p.getTrangThai() == TrangThaiPhong.DA_DAT).count();
            roomsCleaning = rooms.stream().filter(p -> p.getTrangThai() == TrangThaiPhong.DANG_DON).count();

            var allBookings = datPhongRepository.findAll();
            bookingsPending = allBookings.stream().filter(d -> d.getTrangThai() == TrangThaiDatPhong.CHO_XAC_NHAN).count();
            bookingsActive = allBookings.stream().filter(d -> d.getTrangThai() == TrangThaiDatPhong.DA_CHECKIN).count();
            invoicesTotal = hoaDonRepository.count();
            dbUp = 1;
        } catch (Exception ignored) {
            dbUp = 0;
        }

        StringBuilder sb = new StringBuilder();
        appendMetric(sb, "qlks_up", "Application availability (1 = UP)", "gauge", 1);
        appendMetric(sb, "qlks_database_up", "MySQL database connectivity (1 = UP, 0 = DOWN)", "gauge", dbUp);
        appendMetric(sb, "qlks_uptime_seconds", "JVM process uptime in seconds", "gauge", uptimeSec);
        appendMetric(sb, "qlks_jvm_memory_used_bytes", "JVM heap memory currently used in bytes", "gauge", memUsed);
        appendMetric(sb, "qlks_jvm_memory_max_bytes", "JVM max heap memory in bytes", "gauge", memMax);
        appendMetric(sb, "qlks_jvm_threads_live", "Current live JVM thread count", "gauge", liveThreads);

        appendMetric(sb, "qlks_rooms_total", "Total hotel rooms configured", "gauge", roomsTotal);
        appendMetric(sb, "qlks_rooms_available", "Rooms currently available (TRONG)", "gauge", roomsAvailable);
        appendMetric(sb, "qlks_rooms_occupied", "Rooms currently occupied (DANG_O)", "gauge", roomsOccupied);
        appendMetric(sb, "qlks_rooms_reserved", "Rooms currently reserved (DA_DAT)", "gauge", roomsReserved);
        appendMetric(sb, "qlks_rooms_cleaning", "Rooms currently cleaning (DANG_DON)", "gauge", roomsCleaning);
        appendMetric(sb, "qlks_bookings_pending", "Online bookings waiting for approval", "gauge", bookingsPending);
        appendMetric(sb, "qlks_bookings_active", "Active checked-in stays", "gauge", bookingsActive);
        appendMetric(sb, "qlks_invoices_total", "Total paid invoices generated", "counter", invoicesTotal);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("text/plain; version=0.0.4; charset=utf-8"))
                .body(sb.toString());
    }

    private void appendMetric(StringBuilder sb, String name, String help, String type, long value) {
        sb.append("# HELP ").append(name).append(' ').append(help).append('\n');
        sb.append("# TYPE ").append(name).append(' ').append(type).append('\n');
        sb.append(name).append(' ').append(value).append('\n');
    }
}
