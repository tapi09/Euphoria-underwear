package com.euphoria.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AuthRequestDTO {
    
    @NotBlank(message = "Email es requerido")
    @Email(message = "Email inválido")
    private String email;
    
    @NotBlank(message = "Contraseña es requerida")
    @Size(min = 12, message = "Contraseña debe tener al menos 12 caracteres")
    @Pattern(
        regexp = "^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[@#$%^&+=!*_-]).*$",
        message = "Contraseña debe contener: mayúscula, minúscula, número y símbolo"
    )
    private String password;
}