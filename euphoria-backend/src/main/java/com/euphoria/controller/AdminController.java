package com.euphoria.controller;

import com.euphoria.dto.*;
import com.euphoria.entity.*;
import com.euphoria.repository.*;
import com.euphoria.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import com.euphoria.exception.NotFoundException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Slf4j
public class AdminController {
    
    private final OrderService orderService;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    
    // ═══════════════════════════════════════════════════════════
    // ORDERS
    // ═══════════════════════════════════════════════════════════
    
    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<List<OrderDTO>>> getAllOrders() {
        List<OrderDTO> orders = orderRepository.findAll().stream()
                .map(order -> orderService.convertToDTO(order))
                .toList();
        return ResponseEntity.ok(ApiResponse.success(orders));
    }
    
    // ═══════════════════════════════════════════════════════════
    // USERS
    // ═══════════════════════════════════════════════════════════
    
    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<UserDTO>>> getAllUsers() {
        List<UserDTO> users = userRepository.findAll().stream()
                .map(this::convertToUserDTO)
                .toList();
        return ResponseEntity.ok(ApiResponse.success(users));
    }
    
    @PatchMapping("/users/{id}/toggle-status")
    public ResponseEntity<ApiResponse<Void>> toggleUserStatus(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Usuario no encontrado"));
        user.setActive(!user.getActive());
        userRepository.save(user);
        String message = user.getActive() ? "Usuario activado" : "Usuario desactivado";
        return ResponseEntity.ok(ApiResponse.success(message, null));
    }
    
    @PatchMapping("/users/{id}/role")
    public ResponseEntity<ApiResponse<Void>> changeUserRole(
            @PathVariable Long id,
            @RequestBody ChangeRoleRequest request
    ) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Usuario no encontrado"));
        UserRole newRole = UserRole.valueOf(request.getRole());
        user.setRole(newRole);
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("Rol actualizado correctamente", null));
    }
    
    // ═══════════════════════════════════════════════════════════
    // DASHBOARD METRICS
    // ═══════════════════════════════════════════════════════════
    
    @GetMapping("/metrics")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<DashboardMetricsDTO>> getDashboardMetrics(
            @RequestParam(defaultValue = "10") int lowStockThreshold
    ) {
        // Total sales (paid, shipped, delivered)
        BigDecimal totalSales = orderRepository.sumTotalByPaidStatuses();
        
        // Total orders
        long totalOrders = orderRepository.count();
        
        // Orders by status
        Map<String, Long> ordersByStatus = new LinkedHashMap<>();
        for (OrderStatus status : OrderStatus.values()) {
            ordersByStatus.put(status.name(), orderRepository.countByStatus(status));
        }
        
        // Total users
        long totalUsers = userRepository.count();
        
        // Total products
        long totalProducts = productRepository.count();
        
        // Top selling products (from order items)
        List<DashboardMetricsDTO.TopProductDTO> topProducts = getTopSellingProducts(5);
        
        // Low stock products
        List<DashboardMetricsDTO.LowStockProductDTO> lowStockProducts = productRepository
                .findByActiveTrueAndStockLessThanEqual(lowStockThreshold)
                .stream()
                .map(p -> DashboardMetricsDTO.LowStockProductDTO.builder()
                        .id(p.getId())
                        .name(p.getName())
                        .slug(p.getSlug())
                        .stock(p.getStock())
                        .active(p.getActive())
                        .build())
                .sorted(Comparator.comparingInt(DashboardMetricsDTO.LowStockProductDTO::getStock))
                .toList();
        
        DashboardMetricsDTO metrics = DashboardMetricsDTO.builder()
                .totalSales(totalSales != null ? totalSales : BigDecimal.ZERO)
                .totalOrders(totalOrders)
                .ordersByStatus(ordersByStatus)
                .totalUsers(totalUsers)
                .totalProducts(totalProducts)
                .topSellingProducts(topProducts)
                .lowStockProducts(lowStockProducts)
                .build();
        
        return ResponseEntity.ok(ApiResponse.success(metrics));
    }
    
    // ═══════════════════════════════════════════════════════════
    // BULK PRICE UPDATE
    // ═══════════════════════════════════════════════════════════
    
    @PostMapping("/products/bulk-price-update")
    @Transactional
    public ResponseEntity<ApiResponse<Map<String, Object>>> bulkPriceUpdate(
            @Valid @RequestBody BulkPriceUpdateDTO dto
    ) {
        BigDecimal percentage = dto.getPercentage();
        
        if (percentage.compareTo(BigDecimal.valueOf(-99)) < 0 || percentage.compareTo(BigDecimal.valueOf(1000)) > 0) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("El porcentaje debe estar entre -99% y 1000%"));
        }
        
        BigDecimal factor = percentage.divide(BigDecimal.valueOf(100), 6, RoundingMode.HALF_UP);
        
        int updatedCount;
        if (dto.getCategory() != null && !dto.getCategory().isBlank()) {
            updatedCount = productRepository.bulkUpdatePriceByCategory(factor, dto.getCategory());
            log.info("✅ Aumento masivo de precios: {}% aplicado a categoría '{}'. {} productos actualizados.",
                    percentage, dto.getCategory(), updatedCount);
        } else {
            updatedCount = productRepository.bulkUpdatePriceAll(factor);
            log.info("✅ Aumento masivo de precios: {}% aplicado globalmente. {} productos actualizados.",
                    percentage, updatedCount);
        }
        
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("updatedCount", updatedCount);
        result.put("percentage", percentage);
        result.put("category", dto.getCategory());
        
        return ResponseEntity.ok(ApiResponse.success(
                String.format("Se actualizaron %d productos con un %s%% de cambio", updatedCount, percentage), 
                result));
    }
    
    // ═══════════════════════════════════════════════════════════
    // HELPERS
    // ═══════════════════════════════════════════════════════════
    
    private UserDTO convertToUserDTO(User user) {
        return UserDTO.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phone(user.getPhone())
                .role(user.getRole().name())
                .active(user.getActive())
                .createdAt(user.getCreatedAt())
                .build();
    }
    
    private List<DashboardMetricsDTO.TopProductDTO> getTopSellingProducts(int limit) {
        List<Order> allOrders = orderRepository.findAll();
        
        Map<Long, long[]> productSalesMap = new HashMap<>(); // productId -> [totalQty, totalRevenueCents]
        Map<Long, String[]> productInfoMap = new HashMap<>(); // productId -> [name, slug]
        
        for (Order order : allOrders) {
            if (order.getStatus() == OrderStatus.CANCELLED || order.getStatus() == OrderStatus.REFUNDED) {
                continue;
            }
            for (OrderItem item : order.getItems()) {
                Long pid = item.getProduct().getId();
                productSalesMap.computeIfAbsent(pid, k -> new long[]{0, 0});
                productSalesMap.get(pid)[0] += item.getQuantity();
                productSalesMap.get(pid)[1] += item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())).longValue();
                productInfoMap.putIfAbsent(pid, new String[]{item.getProduct().getName(), item.getProduct().getSlug()});
            }
        }
        
        return productSalesMap.entrySet().stream()
                .sorted((a, b) -> Long.compare(b.getValue()[0], a.getValue()[0]))
                .limit(limit)
                .map(entry -> {
                    String[] info = productInfoMap.get(entry.getKey());
                    return DashboardMetricsDTO.TopProductDTO.builder()
                            .id(entry.getKey())
                            .name(info != null ? info[0] : "Producto eliminado")
                            .slug(info != null ? info[1] : "")
                            .totalQuantitySold(entry.getValue()[0])
                            .totalRevenue(BigDecimal.valueOf(entry.getValue()[1]))
                            .build();
                })
                .toList();
    }
}