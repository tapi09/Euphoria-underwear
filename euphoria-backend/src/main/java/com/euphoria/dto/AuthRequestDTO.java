package com.euphoria.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AuthRequestDTO {
    
    @NotBlank(message = "Email es requerido")
    @Email(message = "Email inválido")
    private String email;
    
    @NotBlank(message = "Password es requerida")
    @Size(min = 6, message = "Password debe tener al menos 6 caracteres")
    private String password;
}