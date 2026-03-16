package com.euphoria;

import com.euphoria.dto.CreateProductDTO;
import com.euphoria.dto.ProductDTO;
import com.euphoria.dto.UpdateProductDTO;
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
 * ✅ Test de integración para Products
 *
 * Valida:
 * - Crear producto como admin
 * - Listar productos (público)
 * - Buscar producto por ID
 * - Buscar producto por slug
 * - Actualizar producto como admin
 * - Toggle activo/inactivo
 * - Eliminar producto (soft delete)
 * - Validaciones de entrada
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class ProductIntegrationTest {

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

    private static final String PRODUCTS_API = "/api/products";
    private String adminToken;
    private User adminUser;

    @BeforeEach
    void setUp() throws Exception {
        productRepository.deleteAll();
        userRepository.deleteAll();

        // Crear admin
        adminUser = User.builder()
                .email("admin@test.com")
                .password(passwordEncoder.encode("Admin123!"))
                .firstName("Admin")
                .lastName("User")
                .role(UserRole.ADMIN)
                .active(true)
                .build();
        userRepository.save(adminUser);

        // Login para obtener token
        adminToken = loginAndGetToken("admin@test.com", "Admin123!");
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
                .andExpect(jsonPath("$.success").value(true))
                .andReturn();

        return objectMapper.readTree(result.getResponse().getContentAsString())
                .get("data")
                .get("token")
                .asText();
    }

    @Test
    void testCreateProductAsAdmin() throws Exception {
        CreateProductDTO request = new CreateProductDTO();
        request.setName("Boxer Noir");
        request.setSlug("boxer-noir");
        request.setDescription("Boxer clásico de color negro");
        request.setPrice(new BigDecimal("2500.00"));
        request.setStock(50);
        request.setCategory("boxers");
        request.setMainImage("https://example.com/boxer.jpg");
        request.setActive(true);

        mockMvc.perform(post(PRODUCTS_API)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.name").value("Boxer Noir"))
                .andExpect(jsonPath("$.data.slug").value("boxer-noir"))
                .andExpect(jsonPath("$.data.price").value(2500.00))
                .andExpect(jsonPath("$.data.stock").value(50))
                .andExpect(jsonPath("$.data.category").value("boxers"));
    }

    @Test
    void testCreateProductWithVariants() throws Exception {
        CreateProductDTO request = new CreateProductDTO();
        request.setName("Boxer Variant Test");
        request.setSlug("boxer-variant-test");
        request.setDescription("Boxer con variantes de talle");
        request.setPrice(new BigDecimal("3000.00"));
        request.setStock(100);
        request.setCategory("boxers");
        request.setMainImage("https://example.com/boxer.jpg");

        // Crear variantes
        com.euphoria.dto.ProductVariantDTO variant1 = new com.euphoria.dto.ProductVariantDTO();
        variant1.setSku("BOX-S-BLK");
        variant1.setSize("S");
        variant1.setColor("Black");
        variant1.setStock(20);

        com.euphoria.dto.ProductVariantDTO variant2 = new com.euphoria.dto.ProductVariantDTO();
        variant2.setSku("BOX-M-BLK");
        variant2.setSize("M");
        variant2.setColor("Black");
        variant2.setStock(30);

        request.setVariants(List.of(variant1, variant2));

        mockMvc.perform(post(PRODUCTS_API)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.variants").isArray())
                .andExpect(jsonPath("$.data.variants", hasSize(2)));
    }

    @Test
    void testCreateProductWithoutAuth() throws Exception {
        CreateProductDTO request = new CreateProductDTO();
        request.setName("Unauthorized Product");
        request.setSlug("unauthorized-product");
        request.setDescription("This should fail");
        request.setPrice(new BigDecimal("1000.00"));
        request.setStock(10);
        request.setCategory("test");

        mockMvc.perform(post(PRODUCTS_API)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }

    @Test
    void testGetAllProductsPublic() throws Exception {
        // Crear algunos productos
        createTestProduct("Product 1", "product-1", new BigDecimal("1000"));
        createTestProduct("Product 2", "product-2", new BigDecimal("2000"));

        mockMvc.perform(get(PRODUCTS_API))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.content").isArray())
                .andExpect(jsonPath("$.data.content", hasSize(2)));
    }

    @Test
    void testGetProductsWithPagination() throws Exception {
        // Crear 15 productos
        for (int i = 1; i <= 15; i++) {
            createTestProduct("Product " + i, "product-" + i, new BigDecimal(1000 * i));
        }

        mockMvc.perform(get(PRODUCTS_API)
                        .param("page", "0")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(10)))
                .andExpect(jsonPath("$.data.totalElements").value(15))
                .andExpect(jsonPath("$.data.totalPages").value(2));
    }

    @Test
    void testGetProductsByCategory() throws Exception {
        createTestProductWithCategory("Boxer 1", "boxer-1", "boxers");
        createTestProductWithCategory("Boxer 2", "boxer-2", "boxers");
        createTestProductWithCategory("Brief 1", "brief-1", "briefs");

        mockMvc.perform(get(PRODUCTS_API)
                        .param("category", "boxers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(2)))
                .andExpect(jsonPath("$.data.content[0].category").value("boxers"));
    }

    @Test
    void testGetProductsByPriceRange() throws Exception {
        createTestProduct("Cheap", "cheap", new BigDecimal("500"));
        createTestProduct("Medium", "medium", new BigDecimal("1500"));
        createTestProduct("Expensive", "expensive", new BigDecimal("5000"));

        mockMvc.perform(get(PRODUCTS_API)
                        .param("minPrice", "1000")
                        .param("maxPrice", "3000"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(1)))
                .andExpect(jsonPath("$.data.content[0].name").value("Medium"));
    }

    @Test
    void testSearchProducts() throws Exception {
        createTestProduct("Boxer Clásico", "boxer-classic", new BigDecimal("2000"));
        createTestProduct("Boxer Algodón", "boxer-cotton", new BigDecimal("1800"));
        createTestProduct("Brief Comfort", "brief-comfort", new BigDecimal("1500"));

        mockMvc.perform(get(PRODUCTS_API)
                        .param("search", "algodón"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(1)))
                .andExpect(jsonPath("$.data.content[0].name").value("Boxer Algodón"));
    }

    @Test
    void testGetProductById() throws Exception {
        Long productId = createTestProductAndGetId("Test Product", "test-product", new BigDecimal("1000"));

        mockMvc.perform(get(PRODUCTS_API + "/" + productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(productId.intValue()))
                .andExpect(jsonPath("$.data.name").value("Test Product"));
    }

    @Test
    void testGetProductBySlug() throws Exception {
        createTestProduct("Test Product", "test-product-slug", new BigDecimal("1000"));

        mockMvc.perform(get(PRODUCTS_API + "/slug/test-product-slug"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.slug").value("test-product-slug"));
    }

    @Test
    void testGetProductByNonExistentId() throws Exception {
        mockMvc.perform(get(PRODUCTS_API + "/99999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void testUpdateProductAsAdmin() throws Exception {
        Long productId = createTestProductAndGetId("Original Name", "original-slug", new BigDecimal("1000"));

        UpdateProductDTO request = new UpdateProductDTO();
        request.setName("Updated Name");
        request.setDescription("Updated description");
        request.setPrice(new BigDecimal("1500.00"));

        mockMvc.perform(put(PRODUCTS_API + "/" + productId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.name").value("Updated Name"))
                .andExpect(jsonPath("$.data.price").value(1500.00));
    }

    @Test
    void testToggleProductActive() throws Exception {
        Long productId = createTestProductAndGetId("Test Product", "test-product-toggle", new BigDecimal("1000"));

        // Verificar que está activo inicialmente
        mockMvc.perform(get(PRODUCTS_API + "/" + productId))
                .andExpect(jsonPath("$.data.active").value(true));

        // Toggle a inactivo
        mockMvc.perform(patch(PRODUCTS_API + "/" + productId + "/toggle-active")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.active").value(false));

        // Toggle de nuevo a activo
        mockMvc.perform(patch(PRODUCTS_API + "/" + productId + "/toggle-active")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.active").value(true));
    }

    @Test
    void testDeleteProduct() throws Exception {
        Long productId = createTestProductAndGetId("To Delete", "to-delete", new BigDecimal("1000"));

        mockMvc.perform(delete(PRODUCTS_API + "/" + productId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        // Verificar que el producto está inactivo (soft delete)
        mockMvc.perform(get(PRODUCTS_API + "/" + productId))
                .andExpect(jsonPath("$.data.active").value(false));
    }

    @Test
    void testCreateProductWithInvalidPrice() throws Exception {
        CreateProductDTO request = new CreateProductDTO();
        request.setName("Invalid Price Product");
        request.setSlug("invalid-price");
        request.setPrice(new BigDecimal("-100")); // Precio negativo

        mockMvc.perform(post(PRODUCTS_API)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    // Helpers
    private Long createTestProduct(String name, String slug, BigDecimal price) throws Exception {
        CreateProductDTO request = new CreateProductDTO();
        request.setName(name);
        request.setSlug(slug);
        request.setDescription("Test description");
        request.setPrice(price);
        request.setStock(10);
        request.setCategory("test");
        request.setMainImage("https://example.com/test.jpg");

        MvcResult result = mockMvc.perform(post(PRODUCTS_API)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andReturn();

        return objectMapper.readTree(result.getResponse().getContentAsString())
                .get("data")
                .get("id")
                .asLong();
    }

    private Long createTestProductAndGetId(String name, String slug, BigDecimal price) throws Exception {
        return createTestProduct(name, slug, price);
    }

    private void createTestProductWithCategory(String name, String slug, String category) throws Exception {
        CreateProductDTO request = new CreateProductDTO();
        request.setName(name);
        request.setSlug(slug);
        request.setDescription("Test description");
        request.setPrice(new BigDecimal("1000"));
        request.setStock(10);
        request.setCategory(category);
        request.setMainImage("https://example.com/test.jpg");

        mockMvc.perform(post(PRODUCTS_API)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }
}
