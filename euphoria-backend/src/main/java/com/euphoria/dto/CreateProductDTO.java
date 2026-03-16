package com.euphoria.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class CreateProductDTO {
    
    @NotBlank(message = "Nombre es requerido")
    @Size(max = 200)
    private String name;
    
    private String slug;
    
    @NotBlank(message = "Descripción es requerida")
    private String description;
    
    @NotNull(message = "Precio es requerido")
    @DecimalMin(value = "0.01", message = "Precio debe ser mayor a 0")
    private BigDecimal price;
    
    @NotBlank(message = "Categoría es requerida")
    private String category;
    
    private String mainImage;
    private List<String> images;
    private List<ProductVariantDTO> variants;
    
    @NotNull(message = "Stock es requerido")
    @Min(value = 0, message = "Stock no puede ser negativo")
    private Integer stock;
    
    private Boolean active;
    
    @Size(max = 70)
    private String metaTitle;
    
    @Size(max = 160)
    private String metaDescription;
}