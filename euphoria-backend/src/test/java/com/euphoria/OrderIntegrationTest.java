package com.euphoria;

import com.euphoria.dto.AddToCartDTO;
import com.euphoria.dto.CreateOrderDTO;
import com.euphoria.dto.CreateProductDTO;
import com.euphoria.dto.ShippingAddressDTO;
import com.euphoria.entity.OrderStatus;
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
import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * ✅ Test de integración para Orders
 *
 * Valida:
 * - Crear orden como usuario logueado
 * - Listar mis pedidos
 * - Obtener detalle de una orden
 * - Actualizar estado de orden (admin)
 * - Listar todas las ordenes (admin)
 * - Validaciones
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class OrderIntegrationTest {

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

    private static final String ORDERS_API = "/api/orders";
    private String userToken;
    private String adminToken;
    private Long productId;
    private Long userId;

    @BeforeEach
    void setUp() throws Exception {
        productRepository.deleteAll();
        userRepository.deleteAll();

        // Crear usuario regular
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

        // Crear admin
        User admin = User.builder()
                .email("admin@test.com")
                .password(passwordEncoder.encode("Admin123!"))
                .firstName("Admin")
                .lastName("User")
                .role(UserRole.ADMIN)
                .active(true)
                .build();
        userRepository.save(admin);

        // Login usuarios
        userToken = loginAndGetToken("user@test.com", "User123!");
        adminToken = loginAndGetToken("admin@test.com", "Admin123!");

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
        request.setSlug("test-product-order-" + System.currentTimeMillis());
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
    void testCreateOrder() throws Exception {
        // Agregar producto al carrito primero
        addToCart(productId, 2);

        // Crear orden
        CreateOrderDTO orderRequest = new CreateOrderDTO();
        ShippingAddressDTO address = new ShippingAddressDTO();
        address.setStreet("Calle Falsa");
        address.setNumber("123");
        address.setCity("Buenos Aires");
        address.setState("CABA");
        address.setZipCode("1428");
        address.setCountry("Argentina");
        orderRequest.setShippingAddress(address);

        // Crear items
        com.euphoria.dto.CreateOrderItemDTO item = new com.euphoria.dto.CreateOrderItemDTO();
        item.setProductId(productId);
        item.setQuantity(2);
        orderRequest.setItems(List.of(item));

        mockMvc.perform(post(ORDERS_API)
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(orderRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("PENDING"))
                .andExpect(jsonPath("$.data.total").value(5000.00))
                .andExpect(jsonPath("$.data.items", hasSize(1)))
                .andExpect(jsonPath("$.data.items[0].quantity").value(2));
    }

    @Test
    void testCreateOrderWithoutAuth() throws Exception {
        CreateOrderDTO orderRequest = new CreateOrderDTO();
        ShippingAddressDTO address = new ShippingAddressDTO();
        address.setStreet("Calle Falsa");
        address.setNumber("123");
        address.setCity("Buenos Aires");
        address.setState("CABA");
        address.setZipCode("1428");
        address.setCountry("Argentina");
        orderRequest.setShippingAddress(address);

        mockMvc.perform(post(ORDERS_API)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(orderRequest)))
                .andExpect(status().isForbidden());
    }

    @Test
    void testGetMyOrders() throws Exception {
        // Crear una orden primero
        createTestOrder();

        mockMvc.perform(get(ORDERS_API + "/my-orders")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].userId").value(userId.intValue()));
    }

    @Test
    void testGetMyOrdersEmpty() throws Exception {
        mockMvc.perform(get(ORDERS_API + "/my-orders")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(0)));
    }

    @Test
    void testGetOrderById() throws Exception {
        Long orderId = createTestOrder();

        mockMvc.perform(get(ORDERS_API + "/" + orderId)
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(orderId.intValue()))
                .andExpect(jsonPath("$.data.status").value("PENDING"));
    }

    @Test
    void testGetOrderByIdNotFound() throws Exception {
        mockMvc.perform(get(ORDERS_API + "/99999")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isNotFound());
    }

    @Test
    void testGetAllOrdersAsAdmin() throws Exception {
        // Crear orden como usuario
        createTestOrder();

        mockMvc.perform(get(ORDERS_API)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.content").isArray())
                .andExpect(jsonPath("$.data.content", hasSize(1)));
    }

    @Test
    void testGetAllOrdersAsUser() throws Exception {
        // Usuario regular no debería poder ver todas las órdenes
        mockMvc.perform(get(ORDERS_API)
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void testUpdateOrderStatusAsAdmin() throws Exception {
        Long orderId = createTestOrder();

        mockMvc.perform(patch(ORDERS_API + "/" + orderId + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("status", "SHIPPED"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("SHIPPED"));
    }

    @Test
    void testUpdateOrderStatusAsUser() throws Exception {
        Long orderId = createTestOrder();

        // Usuario regular no debería poder actualizar estado
        mockMvc.perform(patch(ORDERS_API + "/" + orderId + "/status")
                        .header("Authorization", "Bearer " + userToken)
                        .param("status", "SHIPPED"))
                .andExpect(status().isForbidden());
    }

    @Test
    void testUpdateOrderStatusToCancelled() throws Exception {
        Long orderId = createTestOrder();

        mockMvc.perform(patch(ORDERS_API + "/" + orderId + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("status", "CANCELLED"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("CANCELLED"));
    }

    // Helpers
    private void addToCart(Long productId, int quantity) throws Exception {
        AddToCartDTO cartRequest = new AddToCartDTO();
        cartRequest.setProductId(productId);
        cartRequest.setQuantity(quantity);

        mockMvc.perform(post("/api/cart/add")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(cartRequest)))
                .andExpect(status().isOk());
    }

    private Long createTestOrder() throws Exception {
        CreateOrderDTO orderRequest = new CreateOrderDTO();
        ShippingAddressDTO address = new ShippingAddressDTO();
        address.setStreet("Calle Test");
        address.setNumber("456");
        address.setCity("Ciudad Test");
        address.setState("Provincia Test");
        address.setZipCode("1000");
        address.setCountry("Argentina");
        orderRequest.setShippingAddress(address);

        com.euphoria.dto.CreateOrderItemDTO item = new com.euphoria.dto.CreateOrderItemDTO();
        item.setProductId(productId);
        item.setQuantity(1);
        orderRequest.setItems(List.of(item));

        MvcResult result = mockMvc.perform(post(ORDERS_API)
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(orderRequest)))
                .andExpect(status().isOk())
                .andReturn();

        return objectMapper.readTree(result.getResponse().getContentAsString())
                .get("data")
                .get("id")
                .asLong();
    }
}
