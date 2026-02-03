package com.euphoria.bootstrap;

import com.euphoria.repository.UserRepository;
import com.euphoria.entity.User;
import com.euphoria.entity.UserRole;

import jakarta.annotation.PostConstruct;
import jakarta.transaction.Transactional;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;


@Component
@RequiredArgsConstructor
@Profile("dev")
@Slf4j
public class AdminInitializer {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;


    @Value("${ADMIN_EMAIL}")
    private String email;

    @Value("${ADMIN_PASSWORD}")
    private String rawPassword;

    @Value("${ADMIN_FIRST_NAME}")
    private String firstName;

    @Value("${ADMIN_LAST_NAME}")
    private String lastName;

    @PostConstruct
    @Transactional
    public void init() {
        log.info("🚀 AdminInitializer - Iniciando bootstrap de usuario administrador");
        log.info("📧 Email configurado: {}", email);
        
        try {
            // Verificar si ya existe
            boolean exists = userRepository.existsByEmail(email);
            log.info("🔍 ¿Admin ya existe en DB? {}", exists);
            
            if (exists) {
                log.info("⚠️  Admin ya existe, saltando creación");
                return;
            }

            log.info("🔨 Creando nuevo usuario administrador...");
            
            // Crear admin
            User admin = User.builder()
                .email(email)
                .password(passwordEncoder.encode(rawPassword))
                .firstName(firstName)
                .lastName(lastName)
                .role(UserRole.ADMIN)
                .active(true)
                .build();

            log.info("💾 Guardando admin en base de datos...");
            User savedAdmin = userRepository.save(admin);
            
            // Verificar que se guardó correctamente
            log.info("✅ Admin guardado con ID: {}", savedAdmin.getId());
            log.info("📋 Detalles - Email: {}, Nombre: {} {}, Rol: {}, Activo: {}", 
                savedAdmin.getEmail(),
                savedAdmin.getFirstName(),
                savedAdmin.getLastName(),
                savedAdmin.getRole(),
                savedAdmin.getActive()
            );
            
            // Verificación adicional
            boolean nowExists = userRepository.existsByEmail(email);
            log.info("🔍 Verificación post-save - ¿Admin existe ahora? {}", nowExists);
            
            if (nowExists) {
                log.info("✅✅✅ ADMIN BOOTSTRAP COMPLETADO EXITOSAMENTE ✅✅✅");
            } else {
                log.error("❌ ERROR: Admin no se encuentra en DB después del save!");
            }
            
        } catch (Exception e) {
            log.error("❌❌❌ ERROR CRÍTICO al crear admin bootstrap ❌❌❌", e);
            log.error("Detalles del error: {}", e.getMessage());
            log.error("Stack trace completo:", e);
            throw new RuntimeException("Fallo al crear usuario administrador", e);
        }
    }
}
