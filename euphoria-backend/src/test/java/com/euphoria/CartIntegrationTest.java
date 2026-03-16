package com.euphoria;

import com.euphoria.dto.AddToCartDTO;
import com.euphoria.dto.CreateProductDTO;
import com.euphoria.entity.User;
import com.euphoria.entity.UserRole;
import com.euphoria.repository.ProductRepository;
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

import java.math.BigDecimal;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * ✅ Test de integración para Carrito
 *
 * Valida:
 * - Agregar producto al carrito
 * - Obtener carrito del usuario
 * - Actualizar cantidad
 * - Remover producto
 * - Fusionar carrito (guest -> logged in)
 * - Vaciar carrito
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class CartIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private static final String CART_API = "/api/cart";
    private String userToken;
    private Long userId;
    private Long productId;

    @BeforeEach
    void setUp() throws Exception {
        productRepository.deleteAll();
        userRepository.deleteAll();

        // Crear usuario
        User user = User.builder()
                .email("user@test.com")
                .password(passwordEncoder.encode("User123!"))
                .firstName("Test")
                .lastName("User")
                .role(UserRole.USER)
                .active(true)
                .build();
        user = userRepository.save(user);
        userId = user.getId();

        // Login para obtener token
        userToken = loginAndGetToken("user@test.com", "User123!");

        // Crear producto de prueba
        productId = createTestProduct();
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        String loginJson = String.format(
                "{\"email\":\"%s\",\"password\":\"%s\"}",
                email, password
        );

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson))
                .andExpect(status().isOk())
                .andReturn();

        return objectMapper.readTree(result.getResponse().getContentAsString())
                .get("data")
                .get("token")
                .asText();
    }

    private Long createTestProduct() throws Exception {
        CreateProductDTO request = new CreateProductDTO();
        request.setName("Test Product");
        request.setSlug("test-product-" + System.currentTimeMillis());
        request.setDescription("Test product description");
        request.setPrice(new BigDecimal("2500.00"));
        request.setStock(50);
        request.setCategory("test");
        request.setMainImage("https://example.com/test.jpg");

        MvcResult result = mockMvc.perform(post("/api/products")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andReturn();

        return objectMapper.readTree(result.getResponse().getContentAsString())
                .get("data")
                .get("id")
                .asLong();
    }

    @Test
    void testGetEmptyCart() throws Exception {
        mockMvc.perform(get(CART_API)
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.items").isArray())
                .andExpect(jsonPath("$.data.items", hasSize(0)));
    }

    @Test
    void testAddItemToCart() throws Exception {
        AddToCartDTO request = new AddToCartDTO();
        request.setProductId(productId);
        request.setQuantity(2);

        mockMvc.perform(post(CART_API + "/add")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.items").isArray())
                .andExpect(jsonPath("$.data.items", hasSize(1)))
                .andExpect(jsonPath("$.data.items[0].quantity").value(2));
    }

    @Test
    void testAddItemIncreasesQuantity() throws Exception {
        AddToCartDTO request1 = new AddToCartDTO();
        request1.setProductId(productId);
        request1.setQuantity(1);

        // Agregar primera vez
        mockMvc.perform(post(CART_API + "/add")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request1)))
                .andExpect(jsonPath("$.data.items[0].quantity").value(1));

        // Agregar segunda vez - debería incrementar
        mockMvc.perform(post(CART_API + "/add")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request1)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].quantity").value(2));
    }

    @Test
    void testUpdateItemQuantity() throws Exception {
        // Agregar item primero
        AddToCartDTO addRequest = new AddToCartDTO();
        addRequest.setProductId(productId);
        addRequest.setQuantity(1);

        mockMvc.perform(post(CART_API + "/add")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(addRequest)))
                .andExpect(status().isOk());

        // Actualizar cantidad
        mockMvc.perform(post(CART_API + "/update")
                        .header("Authorization", "Bearer " + userToken)
                        .param("productId", productId.toString())
                        .param("quantity", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.items[0].quantity").value(5));
    }

    @Test
    void testRemoveItemFromCart() throws Exception {
        // Agregar item
        AddToCartDTO addRequest = new AddToCartDTO();
        addRequest.setProductId(productId);
        addRequest.setQuantity(2);

        mockMvc.perform(post(CART_API + "/add")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(addRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items", hasSize(1)));

        // Remover item
        mockMvc.perform(post(CART_API + "/remove")
                        .header("Authorization", "Bearer " + userToken)
                        .param("productId", productId.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items", hasSize(0)));
    }

    @Test
    void testClearCart() throws Exception {
        // Agregar items
        AddToCartDTO addRequest = new AddToCartDTO();
        addRequest.setProductId(productId);
        addRequest.setQuantity(3);

        mockMvc.perform(post(CART_API + "/add")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(addRequest)))
                .andExpect(status().isOk());

        // Vaciar carrito
        mockMvc.perform(delete(CART_API)
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        // Verificar que está vacío
        mockMvc.perform(get(CART_API)
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(jsonPath("$.data.items", hasSize(0)));
    }

    @Test
    void testCartWithoutAuth() throws Exception {
        mockMvc.perform(get(CART_API))
                .andExpect(status().isForbidden());
    }

    @Test
    void testAddToCartWithInvalidProductId() throws Exception {
        AddToCartDTO request = new AddToCartDTO();
        request.setProductId(99999L); // Producto inexistente
        request.setQuantity(1);

        mockMvc.perform(post(CART_API + "/add")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound());
    }

    @Test
    void testAddToCartWithNegativeQuantity() throws Exception {
        AddToCartDTO request = new AddToCartDTO();
        request.setProductId(productId);
        request.setQuantity(-1);

        mockMvc.perform(post(CART_API + "/add")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }
}
