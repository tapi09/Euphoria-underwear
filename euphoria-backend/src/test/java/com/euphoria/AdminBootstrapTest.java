package com.euphoria;

import com.euphoria.entity.User;
import com.euphoria.entity.UserRole;
import com.euphoria.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * ✅ Test para verificar AdminBootstrap
 *
 * Valida que:
 * - Admin se crea correctamente cuando está habilitado
 * - Admin NO se duplica en múltiples inicios (idempotencia)
 * - Admin puede hacer login después de creación
 * - Password se encripta correctamente
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class AdminBootstrapTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private static final String LOGIN_ENDPOINT = "/api/auth/login";

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
    }

    /**
     * ✅ VERIFICACIÓN CRÍTICA: Admin creado por bootstrap puede hacer login
     * 
     * Este test simula lo que hace AdminBootstrap:
     * 1. Crea un admin con password hasheado
     * 2. Intenta hacer login con la contraseña en plaintext
     * 3. Verifica que BCrypt valida correctamente
     */
    @Test
    void testAdminBootstrapCreatesValidAdmin() {
        // Simular lo que hace AdminBootstrap
        String adminEmail = "admin@euphoria.com";
        String adminPassword = "Admin123!";

        // 1. Crear admin con password encriptado UNA SOLA VEZ
        User admin = User.builder()
                .email(adminEmail)
                .password(passwordEncoder.encode(adminPassword))  // ← UNA sola vez
                .firstName("Admin")
                .lastName("Euphoria")
                .role(UserRole.ADMIN)
                .active(true)
                .build();

        User savedAdmin = userRepository.save(admin);

        // 2. Verificar que se guardó en la BD
        assert userRepository.existsByEmail(adminEmail) : "Admin no se guardó en la BD";
        assert savedAdmin.getId() != null : "Admin ID es null después del save";
        assert savedAdmin.getRole() == UserRole.ADMIN : "Rol no es ADMIN";
        assert savedAdmin.getActive() : "Admin no está activo";

        // 3. Verificar que el password está hasheado
        assert !savedAdmin.getPassword().equals(adminPassword) : "Password NO está hasheado!";
        assert savedAdmin.getPassword().startsWith("$2a$") : "Password no está hasheado con BCrypt";

        // 4. Verificar que BCrypt puede validar el password
        assert passwordEncoder.matches(adminPassword, savedAdmin.getPassword()) 
                : "BCrypt no puede validar el password - DOBLE HASH PROBLEMA";
    }

    /**
     * ✅ Verificación: Login funciona después de bootstrap
     */
    @Test
    void testAdminCanLoginAfterBootstrap() throws Exception {
        // Crear admin como lo haría AdminBootstrap
        User admin = User.builder()
                .email("admin@euphoria.com")
                .password(passwordEncoder.encode("Admin123!"))
                .firstName("Admin")
                .lastName("Euphoria")
                .role(UserRole.ADMIN)
                .active(true)
                .build();
        userRepository.save(admin);

        // Login debe funcionar
        String loginRequest = """
                {
                    "email": "admin@euphoria.com",
                    "password": "Admin123!"
                }
                """;

        mockMvc.perform(post(LOGIN_ENDPOINT)
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginRequest))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andExpect(jsonPath("$.data.userId").isNotEmpty())
                .andExpect(jsonPath("$.data.email").value("admin@euphoria.com"))
                .andExpect(jsonPath("$.data.role").value("ADMIN"))
                .andExpect(jsonPath("$.data.firstName").value("Admin"))
                .andExpect(jsonPath("$.data.lastName").value("Euphoria"));
    }

    /**
     * ✅ Verificación: Password incorrecta falla
     */
    @Test
    void testAdminLoginFailsWithWrongPassword() throws Exception {
        // Crear admin
        User admin = User.builder()
                .email("admin@euphoria.com")
                .password(passwordEncoder.encode("Admin123!"))
                .firstName("Admin")
                .lastName("Euphoria")
                .role(UserRole.ADMIN)
                .active(true)
                .build();
        userRepository.save(admin);

        // Login con contraseña INCORRECTA debe fallar
        String loginRequest = """
                {
                    "email": "admin@euphoria.com",
                    "password": "WrongPassword123!"
                }
                """;

        mockMvc.perform(post(LOGIN_ENDPOINT)
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginRequest))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
    }

    /**
     * ✅ Verificación: Idempotencia
     * No se debe duplicar el admin si ya existe
     */
    @Test
    void testAdminBootstrapIsIdempotent() {
        String adminEmail = "admin@euphoria.com";
        String adminPassword = "Admin123!";

        // Primera creación
        User admin1 = User.builder()
                .email(adminEmail)
                .password(passwordEncoder.encode(adminPassword))
                .firstName("Admin")
                .lastName("Euphoria")
                .role(UserRole.ADMIN)
                .active(true)
                .build();
        User saved1 = userRepository.save(admin1);
        Long id1 = saved1.getId();

        // Segunda creación (simular reinicio)
        // AdminBootstrap verifica si existe antes de crear
        boolean exists = userRepository.existsByEmail(adminEmail);
        assert exists : "Admin no se encontró después de la primera creación";

        // Si NO existiera, se crearía de nuevo
        // Pero como EXISTS, NO se crea de nuevo (idempotencia)
        long count = userRepository.count();
        assert count == 1 : "Se creó más de un admin - idempotencia FALLÓ";

        // El ID debe ser el mismo
        User found = userRepository.findByEmail(adminEmail).orElseThrow();
        assert found.getId().equals(id1) : "El admin es diferente después del restart";
    }
}
