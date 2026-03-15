package com.euphoria.controller;

import com.euphoria.dto.ApiResponse;
import com.euphoria.dto.AuthRequestDTO;
import com.euphoria.dto.AuthResponseDTO;
import com.euphoria.dto.RegisterRequestDTO;
import com.euphoria.dto.UserDTO;
import com.euphoria.entity.User;
import com.euphoria.repository.UserRepository;
import com.euphoria.security.JwtService;
import com.euphoria.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    
    private final AuthService authService;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponseDTO>> register(@Valid @RequestBody RegisterRequestDTO request) {
        AuthResponseDTO response = authService.register(request);
        return ResponseEntity.ok(ApiResponse.success("Usuario registrado exitosamente", response));
    }
    
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponseDTO>> login(@Valid @RequestBody AuthRequestDTO request) {
        AuthResponseDTO response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Login exitoso", response));
    }
    
    /**
     * Validate current token and return user info.
     * Used by frontend on hydration to verify session is still valid.
     */
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserDTO>> getCurrentUser(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401)
                    .body(ApiResponse.error("No autenticado"));
        }
        
        String token = authHeader.substring(7);
        
        try {
            String email = jwtService.extractUsername(token);
            Long userId = jwtService.extractUserId(token);
            
            if (email == null || userId == null) {
                return ResponseEntity.status(401)
                        .body(ApiResponse.error("Token inválido"));
            }
            
            User user = userRepository.findById(userId).orElse(null);
            if (user == null || !user.getActive()) {
                return ResponseEntity.status(401)
                        .body(ApiResponse.error("Usuario no encontrado o inactivo"));
            }
            
            UserDTO userDTO = UserDTO.builder()
                    .id(user.getId())
                    .email(user.getEmail())
                    .firstName(user.getFirstName())
                    .lastName(user.getLastName())
                    .phone(user.getPhone())
                    .role(user.getRole().name())
                    .active(user.getActive())
                    .createdAt(user.getCreatedAt())
                    .build();
            
            return ResponseEntity.ok(ApiResponse.success(userDTO));
        } catch (Exception e) {
            return ResponseEntity.status(401)
                    .body(ApiResponse.error("Token expirado o inválido"));
        }
    }
}
