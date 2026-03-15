package com.euphoria.service;

import com.euphoria.dto.AuthRequestDTO;
import com.euphoria.dto.AuthResponseDTO;
import com.euphoria.dto.RegisterRequestDTO;
import com.euphoria.entity.User;
import com.euphoria.entity.UserRole;
import com.euphoria.exception.BadRequestException;
import com.euphoria.repository.UserRepository;
import com.euphoria.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    
    @Transactional
    public AuthResponseDTO register(RegisterRequestDTO request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("El email ya está registrado");
        }
        
        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .phone(request.getPhone())
                .role(UserRole.USER)
                .active(true)
                .build();
        
        user = userRepository.save(user);
        
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        // ✅ CRÍTICO: Pasar userId al generar token
        String jwtToken = jwtService.generateToken(userDetails, user.getId());
        
        return AuthResponseDTO.builder()
                .token(jwtToken)
                .userId(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole().name())
                .build();
    }
    
    public AuthResponseDTO login(AuthRequestDTO request) {
        try {
            // ✅ AuthenticationManager valida las credenciales contra BCrypt
            // Si falla aquí, lanza BadCredentialsException que es capturada por GlobalExceptionHandler
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
            );
        } catch (BadCredentialsException e) {
            // No cambiar el mensaje - mantener genérico por seguridad
            throw new BadCredentialsException("Credenciales inválidas");
        } catch (Exception e) {
            throw new BadCredentialsException("Credenciales inválidas");
        }
        
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Credenciales inválidas"));
        
        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getEmail());
        // ✅ CRÍTICO: Pasar userId al generar token
        String jwtToken = jwtService.generateToken(userDetails, user.getId());
        
        return AuthResponseDTO.builder()
                .token(jwtToken)
                .userId(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole().name())
                .build();
    }
    
}