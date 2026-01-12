package com.euphoria.controller;

import com.euphoria.service.MercadoPagoService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/webhooks")
@RequiredArgsConstructor
public class WebhookController {
    
    private final MercadoPagoService mercadoPagoService;
    
    @PostMapping("/mercadopago")
    public ResponseEntity<Void> handleMercadoPagoWebhook(@RequestBody Map<String, Object> payload) {
        try {
            log.info("Webhook received: {}", payload);
            
            String type = (String) payload.get("type");
            
            if ("payment".equals(type)) {
                Map<String, Object> data = (Map<String, Object>) payload.get("data");
                String paymentId = (String) data.get("id");
                
                Map<String, Object> additionalInfo = (Map<String, Object>) payload.get("additional_info");
                String preferenceId = (String) additionalInfo.get("preference_id");
                String status = (String) additionalInfo.get("status");
                String paymentType = (String) additionalInfo.get("payment_type_id");
                
                mercadoPagoService.processWebhook(preferenceId, status, paymentId, paymentType);
            }
            
            return ResponseEntity.status(HttpStatus.OK).build();
            
        } catch (Exception e) {
            log.error("Error processing webhook", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
