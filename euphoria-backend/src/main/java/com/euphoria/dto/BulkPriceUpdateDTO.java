package com.euphoria.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BulkPriceUpdateDTO {
    @NotNull(message = "El porcentaje es obligatorio")
    private BigDecimal percentage;
    
    private String category; // null = global, otherwise filter by category
}
