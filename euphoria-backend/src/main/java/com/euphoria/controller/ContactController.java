package com.euphoria.controller;

import com.euphoria.dto.ApiResponse;
import com.euphoria.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/contact")
@RequiredArgsConstructor
@Slf4j
public class ContactController {

    private final EmailService emailService;

    @PostMapping
    public ResponseEntity<ApiResponse<Map<String, String>>> sendMessage(
            @RequestBody Map<String, String> contactRequest
    ) {
        try {
            String name = contactRequest.get("name");
            String email = contactRequest.get("email");
            String subject = contactRequest.getOrDefault("subject", "Consulta desde Euphoria");
            String message = contactRequest.get("message");

            if (name == null || email == null || message == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("Por favor completá todos los campos obligatorios"));
            }

            // Enviar email al administrador
            emailService.sendContactEmail(name, email, subject, message);

            log.info("✅ Mensaje de contacto enviado por: {} <{}>", name, email);

            return ResponseEntity.ok(ApiResponse.success(
                "Mensaje enviado correctamente",
                Map.of("message", "Mensaje enviado correctamente")
            ));
        } catch (Exception e) {
            log.error("❌ Error al enviar mensaje de contacto", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error al enviar el mensaje"));
        }
    }
}
