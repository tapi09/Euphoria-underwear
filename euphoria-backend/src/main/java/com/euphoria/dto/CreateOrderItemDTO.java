package com.euphoria.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateOrderItemDTO {
    
    @NotNull(message = "ID de producto es requerido")
    private Long productId;
    
    @NotNull(message = "Cantidad es requerida")
    @Min(value = 1, message = "Cantidad debe ser al menos 1")
    private Integer quantity;
    
    private ProductVariantDTO variant;
}