package com.euphoria.dto;

import lombok.Data;

@Data
public class ChangeRoleRequest {
    private String role; // "USER" o "ADMIN"
}