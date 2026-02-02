package com.euphoria.controller;

import com.euphoria.dto.*;
import com.euphoria.entity.*;
import com.euphoria.repository.*;
import com.euphoria.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.euphoria.exception.NotFoundException;

import java.util.List;

/**
 * ✅ NUEVO: Controlador Admin para gestión completa
 * 
 * Endpoints exclusivos para administradores:
 * - Listar todos los pedidos
 * - Listar todos los usuarios
 * - Gestionar usuarios (activar/desactivar, cambiar roles)
 */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    
    private final OrderService orderService;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    
    /**
     * ✅ GET /api/admin/orders
     * Lista TODOS los pedidos del sistema (para admin)
     */
    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<List<OrderDTO>>> getAllOrders() {
        // Obtener todas las órdenes sin filtrar por usuario
        List<OrderDTO> orders = orderRepository.findAll().stream()
                .map(order -> orderService.convertToDTO(order))
                .toList();
        
        return ResponseEntity.ok(ApiResponse.success(orders));
    }
    
    /**
     * ✅ GET /api/admin/users
     * Lista TODOS los usuarios del sistema
     */
    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<UserDTO>>> getAllUsers() {
        List<UserDTO> users = userRepository.findAll().stream()
                .map(this::convertToUserDTO)
                .toList();
        
        return ResponseEntity.ok(ApiResponse.success(users));
    }
    
    /**
     * ✅ PATCH /api/admin/users/{id}/toggle-status
     * Activa/desactiva un usuario
     */
    @PatchMapping("/users/{id}/toggle-status")
    public ResponseEntity<ApiResponse<Void>> toggleUserStatus(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Usuario no encontrado"));
        
        user.setActive(!user.getActive());
        userRepository.save(user);
        
        String message = user.getActive() ? "Usuario activado" : "Usuario desactivado";
        return ResponseEntity.ok(ApiResponse.success(message, null));
    }
    
    /**
     * ✅ PATCH /api/admin/users/{id}/role
     * Cambia el rol de un usuario
     */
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
    
    /**
     * Helper: Convertir User a UserDTO
     */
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
}