package com.euphoria.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class CreateOrderDTO {
    
    @NotEmpty(message = "Debe incluir al menos un producto")
    @Valid
    private List<CreateOrderItemDTO> items;
    
    @NotNull(message = "Dirección de envío es requerida")
    @Valid
    private ShippingAddressDTO shippingAddress;
    
    private String notes;
}