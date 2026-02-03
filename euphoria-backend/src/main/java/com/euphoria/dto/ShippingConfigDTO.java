package com.euphoria.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShippingConfigDTO {
    private Long id;
    
    @NotBlank(message = "La clave de configuración es obligatoria")
    private String configKey;
    
    @NotBlank(message = "El nombre es obligatorio")
    private String name;
    
    private String description;
    
    @NotNull(message = "El precio es obligatorio")
    @DecimalMin(value = "0.0", message = "El precio debe ser mayor o igual a 0")
    private BigDecimal price;
    
    @Min(value = 0, message = "Los días estimados deben ser mayores o iguales a 0")
    private Integer estimatedDays;
    
    @DecimalMin(value = "0.0", message = "El umbral debe ser mayor o igual a 0")
    private BigDecimal freeShippingThreshold;
    
    private Boolean active;
}
