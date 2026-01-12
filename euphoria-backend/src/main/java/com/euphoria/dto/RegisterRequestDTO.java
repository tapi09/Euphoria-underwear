package com.euphoria.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequestDTO {
    
    @NotBlank(message = "Email es requerido")
    @Email(message = "Email inválido")
    private String email;
    
    @NotBlank(message = "Password es requerida")
    @Size(min = 6, message = "Password debe tener al menos 6 caracteres")
    private String password;
    
    @NotBlank(message = "Nombre es requerido")
    @Size(max = 50)
    private String firstName;
    
    @NotBlank(message = "Apellido es requerido")
    @Size(max = 50)
    private String lastName;
    
    @Size(max = 20)
    private String phone;
}