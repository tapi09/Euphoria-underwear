package com.euphoria.controller;

import com.euphoria.dto.ApiResponse;
import com.euphoria.dto.CreateProductDTO;
import com.euphoria.dto.PageResponse;
import com.euphoria.dto.ProductDTO;
import com.euphoria.dto.UpdateProductDTO;
import com.euphoria.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {
    
    private final ProductService productService;
    
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<ProductDTO>>> getAllProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "false") boolean includeInactive
    ) {
        PageResponse<ProductDTO> response = productService.getAllProducts(
                page, size, sortBy, category, minPrice, maxPrice, search, includeInactive
        );
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductDTO>> getProductById(@PathVariable Long id) {
        ProductDTO product = productService.getProductById(id);
        return ResponseEntity.ok(ApiResponse.success(product));
    }
    
    @GetMapping("/slug/{slug}")
    public ResponseEntity<ApiResponse<ProductDTO>> getProductBySlug(@PathVariable String slug) {
        ProductDTO product = productService.getProductBySlug(slug);
        return ResponseEntity.ok(ApiResponse.success(product));
    }
    
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductDTO>> createProduct(@Valid @RequestBody CreateProductDTO dto) {
        ProductDTO product = productService.createProduct(dto);
        return ResponseEntity.ok(ApiResponse.success("Producto creado exitosamente", product));
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductDTO>> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody UpdateProductDTO dto
    ) {
        ProductDTO product = productService.updateProduct(id, dto);
        return ResponseEntity.ok(ApiResponse.success("Producto actualizado exitosamente", product));
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok(ApiResponse.success("Producto eliminado exitosamente", null));
    }
    
    @PatchMapping("/{id}/toggle-active")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductDTO>> toggleProductActive(@PathVariable Long id) {
        ProductDTO product = productService.toggleProductActive(id);
        String message = product.getActive() ? "Producto activado" : "Producto desactivado";
        return ResponseEntity.ok(ApiResponse.success(message, product));
    }
    
    @PatchMapping("/{id}/update-stock")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductDTO>> updateStock(
            @PathVariable Long id,
            @RequestParam Integer stock
    ) {
        ProductDTO product = productService.updateStock(id, stock);
        return ResponseEntity.ok(ApiResponse.success("Stock actualizado", product));
    }
}