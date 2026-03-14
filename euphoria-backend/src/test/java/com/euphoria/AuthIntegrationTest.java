package com.euphoria;

import com.euphoria.dto.AuthRequestDTO;
import com.euphoria.dto.AuthResponseDTO;
import com.euphoria.dto.RegisterRequestDTO;
import com.euphoria.entity.User;
import com.euphoria.entity.UserRole;
import com.euphoria.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * ✅ Test de integración para Auth
 *
 * Valida:
 * - Login de admin funciona
 * - Login de usuario regular funciona
 * - Password incorrecta retorna 401
 * - Usuario inexistente retorna 401
 * - JWT contiene userId
 * - Registro crea usuario correctamente
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class AuthIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private static final String AUTH_API = "/api/auth";
    private static final String LOGIN_ENDPOINT = AUTH_API + "/login";
    private static final String REGISTER_ENDPOINT = AUTH_API + "/register";

    @BeforeEach
    void setUp() {
        // Limpiar base de datos
        userRepository.deleteAll();
    }

    @Test
    void testRegisterUserSuccess() throws Exception {
        RegisterRequestDTO request = new RegisterRequestDTO();
        request.setEmail("newuser@test.com");
        request.setPassword("Password123!");
        request.setFirstName("Test");
        request.setLastName("User");
        request.setPhone("1234567890");

        MvcResult result = mockMvc.perform(post(REGISTER_ENDPOINT)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andExpect(jsonPath("$.data.userId").isNotEmpty())
                .andExpect(jsonPath("$.data.email").value("newuser@test.com"))
                .andExpect(jsonPath("$.data.firstName").value("Test"))
                .andExpect(jsonPath("$.data.role").value("USER"))
                .andReturn();

        // Verificar que el usuario se creó en la BD
        assert userRepository.existsByEmail("newuser@test.com");
    }

    @Test
    void testAdminLoginSuccess() throws Exception {
        // Crear un admin en la BD
        User admin = User.builder()
                .email("admin@test.com")
                .password(passwordEncoder.encode("Admin123!"))
                .firstName("Admin")
                .lastName("User")
                .role(UserRole.ADMIN)
                .active(true)
                .build();
        userRepository.save(admin);

        AuthRequestDTO request = new AuthRequestDTO();
        request.setEmail("admin@test.com");
        request.setPassword("Admin123!");

        mockMvc.perform(post(LOGIN_ENDPOINT)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andExpect(jsonPath("$.data.userId").isNotEmpty())
                .andExpect(jsonPath("$.data.email").value("admin@test.com"))
                .andExpect(jsonPath("$.data.role").value("ADMIN"));
    }

    @Test
    void testUserLoginSuccess() throws Exception {
        // Crear un usuario regular
        User user = User.builder()
                .email("user@test.com")
                .password(passwordEncoder.encode("UserPass123!"))
                .firstName("Regular")
                .lastName("User")
                .role(UserRole.USER)
                .active(true)
                .build();
        userRepository.save(user);

        AuthRequestDTO request = new AuthRequestDTO();
        request.setEmail("user@test.com");
        request.setPassword("UserPass123!");

        mockMvc.perform(post(LOGIN_ENDPOINT)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andExpect(jsonPath("$.data.role").value("USER"));
    }

    @Test
    void testLoginWithIncorrectPassword() throws Exception {
        // Crear un usuario
        User user = User.builder()
                .email("user@test.com")
                .password(passwordEncoder.encode("CorrectPassword123!"))
                .firstName("Test")
                .lastName("User")
                .role(UserRole.USER)
                .active(true)
                .build();
        userRepository.save(user);

        AuthRequestDTO request = new AuthRequestDTO();
        request.setEmail("user@test.com");
        request.setPassword("WrongPassword123!");

        mockMvc.perform(post(LOGIN_ENDPOINT)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void testLoginWithNonExistentUser() throws Exception {
        AuthRequestDTO request = new AuthRequestDTO();
        request.setEmail("nonexistent@test.com");
        request.setPassword("Password123!");

        mockMvc.perform(post(LOGIN_ENDPOINT)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void testLoginWithInactiveUser() throws Exception {
        // Crear un usuario inactivo
        User user = User.builder()
                .email("inactive@test.com")
                .password(passwordEncoder.encode("Password123!"))
                .firstName("Inactive")
                .lastName("User")
                .role(UserRole.USER)
                .active(false)
                .build();
        userRepository.save(user);

        AuthRequestDTO request = new AuthRequestDTO();
        request.setEmail("inactive@test.com");
        request.setPassword("Password123!");

        mockMvc.perform(post(LOGIN_ENDPOINT)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void testRegisterDuplicateEmail() throws Exception {
        // Crear un usuario
        User user = User.builder()
                .email("duplicate@test.com")
                .password(passwordEncoder.encode("Password123!"))
                .firstName("Test")
                .lastName("User")
                .role(UserRole.USER)
                .active(true)
                .build();
        userRepository.save(user);

        // Intentar registrar con el mismo email
        RegisterRequestDTO request = new RegisterRequestDTO();
        request.setEmail("duplicate@test.com");
        request.setPassword("Password123!");
        request.setFirstName("Test2");
        request.setLastName("User2");

        mockMvc.perform(post(REGISTER_ENDPOINT)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void testLoginValidatesRequiredFields() throws Exception {
        // Email vacío
        AuthRequestDTO request = new AuthRequestDTO();
        request.setEmail("");
        request.setPassword("Password123!");

        mockMvc.perform(post(LOGIN_ENDPOINT)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }
}
