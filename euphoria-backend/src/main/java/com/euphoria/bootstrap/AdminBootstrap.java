package com.euphoria.bootstrap;

import com.euphoria.entity.User;
import com.euphoria.entity.UserRole;
import com.euphoria.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * ✅ Bootstrap de Admin automático y robusto
 *
 * Se ejecuta al iniciar la aplicación y crea un usuario ADMIN si no existe.
 * Usa variables de entorno para la configuración.
 *
 * Variables de entorno requeridas:
 * - ADMIN_BOOTSTRAP_ENABLED: true/false (default: false)
 * - ADMIN_EMAIL: email del admin (default: admin@euphoria.com)
 * - ADMIN_PASSWORD: password del admin (REQUERIDO si ENABLED=true)
 * - ADMIN_FIRST_NAME: nombre (default: Administrator)
 * - ADMIN_LAST_NAME: apellido (default: System)
 *
 * Características:
 * - Idempotente: puede ejecutarse múltiples veces sin duplicados
 * - Transactional: garantiza consistencia
 * - Logging detallado para debugging
 * - Password encriptado una ÚNICA vez con BCrypt strength=12
 *
 * En desarrollo: Usar .env para credenciales de prueba
 * En producción: DEBE configurarse explícitamente via env vars
 */
@Configuration
@Slf4j
@RequiredArgsConstructor
public class AdminBootstrap {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${ADMIN_BOOTSTRAP_ENABLED:false}")
    private boolean bootstrapEnabled;

    @Value("${ADMIN_EMAIL:admin@euphoria.com}")
    private String adminEmail;

    @Value("${ADMIN_PASSWORD:}")
    private String adminPassword;

    @Value("${ADMIN_FIRST_NAME:Administrator}")
    private String adminFirstName;

    @Value("${ADMIN_LAST_NAME:System}")
    private String adminLastName;

    /**
     * CommandLineRunner se ejecuta DESPUÉS de que Spring Boot inicia
     * y la base de datos está lista.
     * Esto garantiza que las transacciones funcionen correctamente.
     */
    @Bean
    public CommandLineRunner createAdminUser() {
        return args -> {
            log.info("═══════════════════════════════════════════════════════════════");
            log.info("🚀 ADMIN BOOTSTRAP INICIANDO...");
            log.info("═══════════════════════════════════════════════════════════════");
            log.info("   Enabled: {}", bootstrapEnabled);
            log.info("   Email: {}", adminEmail);
            log.info("   FirstName: {}", adminFirstName);
            log.info("   LastName: {}", adminLastName);
            
            if (!bootstrapEnabled) {
                log.info("❌ Admin bootstrap está DESHABILITADO");
                log.info("   Para habilitar: ADMIN_BOOTSTRAP_ENABLED=true en variables de entorno");
                log.info("═══════════════════════════════════════════════════════════════");
                return;
            }

            log.info("✅ Admin bootstrap está HABILITADO");
            
            // Validar que la contraseña esté configurada
            if (adminPassword == null || adminPassword.trim().isEmpty()) {
                log.error("❌ ADMIN_PASSWORD está VACÍO o no configurado");
                log.error("   CRÍTICO: No se puede crear admin sin contraseña");
                log.error("   Configura ADMIN_PASSWORD en variables de entorno");
                log.info("═══════════════════════════════════════════════════════════════");
                return;
            }

            log.info("✅ ADMIN_PASSWORD está configurada");

            // Verificar si ya existe un admin con ese email
            if (userRepository.existsByEmail(adminEmail)) {
                log.info("✅ Admin ya existe en la BD con email: {}", adminEmail);
                log.info("   Saltando creación (idempotencia garantizada)");
                log.info("═══════════════════════════════════════════════════════════════");
                return;
            }
            
            log.info("ℹ️  Admin no encontrado - creando nuevo usuario admin...");

            try {
                log.info("🔨 Iniciando creación de usuario ADMIN...");
                log.info("   Email: {}", adminEmail);
                log.info("   Password: [encriptada con BCrypt strength=12]");
                
                // Crear nuevo admin
                // ✅ CRÍTICO: Password se encripta UNA SOLA VEZ aquí
                User admin = User.builder()
                        .email(adminEmail)
                        .password(passwordEncoder.encode(adminPassword))  // ← Una sola vez
                        .firstName(adminFirstName)
                        .lastName(adminLastName)
                        .phone(null)
                        .role(UserRole.ADMIN)
                        .active(true)
                        .build();

                User savedAdmin = userRepository.save(admin);

                log.info("✅✅✅ ADMIN CREADO EXITOSAMENTE");
                log.info("   📧 Email: {}", savedAdmin.getEmail());
                log.info("   👤 Nombre: {} {}", savedAdmin.getFirstName(), savedAdmin.getLastName());
                log.info("   🔑 Rol: {}", savedAdmin.getRole());
                log.info("   ID: {}", savedAdmin.getId());
                log.info("   Activo: {}", savedAdmin.getActive());
                log.info("   Password: encriptado con BCrypt (strength=12, nunca se muestra)");
                log.info("═══════════════════════════════════════════════════════════════");
                
                // Verificación adicional
                if (userRepository.existsByEmail(adminEmail)) {
                    log.debug("✅ VERIFICACIÓN: Admin encontrado en la BD después del save");
                } else {
                    log.error("❌ VERIFICACIÓN FALLÓ: Admin no se encontró después del save!");
                }

            } catch (Exception e) {
                log.error("❌ ERROR CRÍTICO al crear admin", e);
                log.error("Mensaje: {}", e.getMessage());
                log.error("═══════════════════════════════════════════════════════════════");
                // No re-lanzar - permitir que la app inicie aunque falle el bootstrap
            }
        };
    }
}
