package com.example.qlksbackend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.function.Function;

@Component
public class JwtUtil {

    @Value("${qlks.jwt.secret}")
    private String secret;

    @Value("${qlks.jwt.expiration-ms}")
    private long expirationMs;

    private SecretKey key() {
        return Keys.hmacShaKeyFor(secret.getBytes());
    }

    public String generateToken(String tenDangNhap, String vaiTro, int tokenVersion) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);
        return Jwts.builder()
                .setSubject(tenDangNhap)
                .claim("vaiTro", vaiTro)
                .claim("tokenVersion", tokenVersion)
                .setIssuedAt(now)
                .setExpiration(expiry)
                .signWith(key(), SignatureAlgorithm.HS256)
                .compact();
    }

    public long getExpirationMs() {
        return expirationMs;
    }

    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    public String extractRole(String token) {
        return extractAllClaims(token).get("vaiTro", String.class);
    }

    public int extractTokenVersion(String token) {
        Object version = extractAllClaims(token).get("tokenVersion");
        return version != null ? Integer.parseInt(version.toString()) : -1;
    }

    public boolean isTokenValid(String token, String expectedUsername, int expectedTokenVersion) {
        final String username = extractUsername(token);
        return username.equals(expectedUsername)
                && !isExpired(token)
                && extractTokenVersion(token) == expectedTokenVersion;
    }

    private boolean isExpired(String token) {
        return extractClaim(token, Claims::getExpiration).before(new Date());
    }

    private <T> T extractClaim(String token, Function<Claims, T> resolver) {
        return resolver.apply(extractAllClaims(token));
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(key())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }
}
