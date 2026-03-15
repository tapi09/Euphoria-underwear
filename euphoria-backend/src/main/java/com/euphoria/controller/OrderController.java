package com.euphoria.controller;

import com.euphoria.dto.ApiResponse;
import com.euphoria.dto.CreateOrderDTO;
import com.euphoria.dto.OrderDTO;
import com.euphoria.dto.PageResponse;
import com.euphoria.entity.OrderStatus;
import com.euphoria.exception.BadRequestException;
import com.euphoria.security.JwtService;
import com.euphoria.service.OrderService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {
    
    private final OrderService orderService;
    private final JwtService jwtService;
    
    @PostMapping
    public ResponseEntity<ApiResponse<OrderDTO>> createOrder(
            @Valid @RequestBody CreateOrderDTO dto,
            HttpServletRequest request
    ) {
        Long userId = getUserIdFromRequest(request);
        OrderDTO order = orderService.createOrder(dto, userId);
        return ResponseEntity.ok(ApiResponse.success("Pedido creado exitosamente", order));
    }
    
    @GetMapping("/my-orders")
    public ResponseEntity<ApiResponse<List<OrderDTO>>> getMyOrders(HttpServletRequest request) {
        Long userId = getUserIdFromRequest(request);
        List<OrderDTO> orders = orderService.getUserOrders(userId);
        return ResponseEntity.ok(ApiResponse.success(orders));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrderDTO>> getOrderById(
            @PathVariable Long id,
            HttpServletRequest request
    ) {
        Long userId = getUserIdFromRequest(request);
        OrderDTO order = orderService.getOrderById(id, userId);
        return ResponseEntity.ok(ApiResponse.success(order));
    }
    
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<OrderDTO>>> getAllOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        PageResponse<OrderDTO> response = orderService.getAllOrders(page, size);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<OrderDTO>> updateOrderStatus(
            @PathVariable Long id,
            @RequestParam OrderStatus status
    ) {
        OrderDTO order = orderService.updateOrderStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success("Estado actualizado exitosamente", order));
    }
    
    /**
     * Extrae userId del JWT token en el header Authorization.
     * No depende de authentication.getCredentials() que puede ser null.
     */
    private Long getUserIdFromRequest(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new BadRequestException("Usuario no autenticado");
        }
        
        String token = authHeader.substring(7);
        Long userId = jwtService.extractUserId(token);
        
        if (userId == null) {
            throw new BadRequestException("Token inválido: no contiene userId");
        }
        
        return userId;
    }
}