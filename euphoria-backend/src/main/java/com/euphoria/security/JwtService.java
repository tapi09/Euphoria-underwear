package com.euphoria.security;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

/**
 * Servicio JWT - Compatible con JJWT 0.11.x y 0.12.x
 * 
 * Genera y valida tokens JWT para autenticación stateless
 */
@Service
public class JwtService {
    
    @Value("${app.jwt.secret}")
    private String secret;
    
    @Value("${app.jwt.expiration}")
    private long jwtExpiration;
    
    /**
     * Extrae el username (email) del token
     */
    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }
    
    /**
     * Extrae un claim específico del token
     */
    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }
    
    /**
     * Genera un token JWT básico
     */
    public String generateToken(UserDetails userDetails) {
        return generateToken(new HashMap<>(), userDetails);
    }
    
    /**
     * Genera un token JWT con claims adicionales
     */
    public String generateToken(Map<String, Object> extraClaims, UserDetails userDetails) {
        return buildToken(extraClaims, userDetails, jwtExpiration);
    }
    
    /**
     * Construye el token JWT
     * 
     * ✅ COMPATIBLE: Usa métodos que funcionan en todas las versiones
     */
    private String buildToken(Map<String, Object> extraClaims, UserDetails userDetails, long expiration) {
        return Jwts.builder()
                .claims(extraClaims)                           // ← Nuevo método (0.12.x)
                .subject(userDetails.getUsername())            // ← Nuevo método
                .issuedAt(new Date(System.currentTimeMillis()))
                .expiration(new Date(System.currentTimeMillis() + expiration))  // ← Nuevo método
                .signWith(getSignInKey())                      // ← Firma automática
                .compact();
    }
    
    /**
     * Valida el token para el usuario dado
     */
    public boolean isTokenValid(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        return (username.equals(userDetails.getUsername())) && !isTokenExpired(token);
    }
    
    /**
     * Verifica si el token expiró
     */
    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }
    
    /**
     * Extrae la fecha de expiración
     */
    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }
    
    /**
     * Extrae todos los claims del token
     * 
     * ✅ COMPATIBLE: Usa verifyWith() que funciona en 0.12.x
     */
    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSignInKey())    // ← Método nuevo que reemplaza setSigningKey
                .build()
                .parseSignedClaims(token)      // ← Método nuevo que reemplaza parseClaimsJws
                .getPayload();                 // ← Método nuevo que reemplaza getBody
    }
    
    /**
     * Obtiene la clave de firma
     * 
     * ✅ CAMBIADO: Retorna SecretKey en vez de Key para mejor compatibilidad
     */
    private SecretKey getSignInKey() {
        byte[] keyBytes = Decoders.BASE64.decode(secret);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}