package com.euphoria.controller;

import com.euphoria.dto.AddToCartDTO;
import com.euphoria.dto.ApiResponse;
import com.euphoria.dto.CartDTO;
import com.euphoria.security.JwtService;
import com.euphoria.service.CartService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;
    private final JwtService jwtService;

    private Long getUserId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            return jwtService.extractUserId(token);
        }
        throw new RuntimeException("Unauthorized");
    }

    @GetMapping
    public ResponseEntity<ApiResponse<CartDTO>> getCart(HttpServletRequest request) {
        Long userId = getUserId(request);
        CartDTO cart = cartService.getCart(userId);
        return ResponseEntity.ok(ApiResponse.<CartDTO>success("Carrito obtenido", cart));
    }

    @PostMapping("/add")
    public ResponseEntity<ApiResponse<CartDTO>> addToCart(
            HttpServletRequest request,
            @RequestBody AddToCartDTO dto
    ) {
        Long userId = getUserId(request);
        CartDTO cart = cartService.addToCart(userId, dto);
        return ResponseEntity.ok(ApiResponse.<CartDTO>success("Producto agregado", cart));
    }

    @PostMapping("/remove")
    public ResponseEntity<ApiResponse<CartDTO>> removeFromCart(
            HttpServletRequest request,
            @RequestParam Long productId,
            @RequestParam(required = false) String variantSku
    ) {
        Long userId = getUserId(request);
        CartDTO cart = cartService.removeFromCart(userId, productId, variantSku);
        return ResponseEntity.ok(ApiResponse.<CartDTO>success("Producto eliminado", cart));
    }

    @PostMapping("/update")
    public ResponseEntity<ApiResponse<CartDTO>> updateQuantity(
            HttpServletRequest request,
            @RequestParam Long productId,
            @RequestParam Integer quantity,
            @RequestParam(required = false) String variantSku
    ) {
        Long userId = getUserId(request);
        CartDTO cart = cartService.updateQuantity(userId, productId, variantSku, quantity);
        return ResponseEntity.ok(ApiResponse.<CartDTO>success("Cantidad actualizada", cart));
    }
    
    @PostMapping("/merge")
    public ResponseEntity<ApiResponse<CartDTO>> mergeCart(
            HttpServletRequest request,
            @RequestBody List<AddToCartDTO> localItems
    ) {
        Long userId = getUserId(request);
        CartDTO cart = cartService.mergeCart(userId, localItems);
        return ResponseEntity.ok(ApiResponse.<CartDTO>success("Carrito fusionado", cart));
    }
    
    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> clearCart(HttpServletRequest request) {
        Long userId = getUserId(request);
        cartService.clearCart(userId);
        return ResponseEntity.ok(ApiResponse.<Void>success("Carrito vaciado", null));
    }
}
