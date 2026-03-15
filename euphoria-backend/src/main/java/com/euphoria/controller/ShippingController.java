package com.euphoria.controller;

import com.euphoria.dto.ApiResponse;
import com.euphoria.dto.ShippingConfigDTO;
import com.euphoria.service.ShippingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shipping")
@RequiredArgsConstructor
public class ShippingController {
    
    private final ShippingService shippingService;
    
    /**
     * Get all shipping options (public)
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<ShippingConfigDTO>>> getAllShippingOptions() {
        List<ShippingConfigDTO> options = shippingService.getAllShippingOptions();
        return ResponseEntity.ok(ApiResponse.success(options));
    }
    
    /**
     * Get shipping option by key (public)
     */
    @GetMapping("/{configKey}")
    public ResponseEntity<ApiResponse<ShippingConfigDTO>> getShippingByKey(@PathVariable String configKey) {
        ShippingConfigDTO config = shippingService.getShippingByKey(configKey);
        return ResponseEntity.ok(ApiResponse.success(config));
    }
    
    /**
     * Update shipping configuration (admin only)
     */
    @PutMapping("/admin/{configKey}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ShippingConfigDTO>> updateShipping(
            @PathVariable String configKey,
            @Valid @RequestBody ShippingConfigDTO dto
    ) {
        ShippingConfigDTO config = shippingService.updateShipping(configKey, dto);
        return ResponseEntity.ok(ApiResponse.success("Configuración de envío actualizada", config));
    }
    
    /**
     * Create new shipping option (admin only)
     */
    @PostMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ShippingConfigDTO>> createShipping(@Valid @RequestBody ShippingConfigDTO dto) {
        ShippingConfigDTO config = shippingService.createShipping(dto);
        return ResponseEntity.ok(ApiResponse.success("Configuración de envío creada", config));
    }
}
