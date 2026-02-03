package com.euphoria.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateProductDTO {
    
    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 200, message = "El nombre no puede exceder 200 caracteres")
    private String name;
    
    @Size(max = 2000, message = "La descripción no puede exceder 2000 caracteres")
    private String description;
    
    @NotNull(message = "El precio es obligatorio")
    @DecimalMin(value = "0.0", inclusive = false, message = "El precio debe ser mayor a 0")
    private BigDecimal price;
    
    @NotBlank(message = "La categoría es obligatoria")
    private String category;
    
    private String mainImage;
    
    private List<String> images;
    
    private String variants;  // JSON string
    
    @Min(value = 0, message = "El stock no puede ser negativo")
    private Integer stock;
    
    private Boolean active;
    
    @Size(max = 70, message = "El meta title no puede exceder 70 caracteres")
    private String metaTitle;
    
    @Size(max = 160, message = "La meta description no puede exceder 160 caracteres")
    private String metaDescription;
    
    private Integer displayOrder;
}
