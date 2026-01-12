package com.euphoria.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShippingAddressDTO {
    
    @NotBlank(message = "Calle es requerida")
    @Size(max = 200)
    private String street;
    
    @NotBlank(message = "Número es requerido")
    @Size(max = 10)
    private String number;
    
    @Size(max = 50)
    private String floor;
    
    @Size(max = 50)
    private String apartment;
    
    @NotBlank(message = "Ciudad es requerida")
    @Size(max = 100)
    private String city;
    
    @NotBlank(message = "Provincia es requerida")
    @Size(max = 100)
    private String state;
    
    @NotBlank(message = "Código postal es requerido")
    @Pattern(regexp = "^[0-9]{4}$", message = "Código postal inválido")
    private String zipCode;
    
    @NotBlank(message = "País es requerido")
    @Size(max = 50)
    private String country;
    
    @Size(max = 200)
    private String reference;
}