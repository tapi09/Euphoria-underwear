package com.euphoria.controller;

import com.euphoria.dto.ApiResponse;
import com.euphoria.service.MercadoPagoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {
    
    private final MercadoPagoService mercadoPagoService;
    
    @PostMapping("/create-preference")
    public ResponseEntity<ApiResponse<Map<String, String>>> createPreference(@RequestParam Long orderId) {
        String initPoint = mercadoPagoService.createPreference(orderId);
        return ResponseEntity.ok(ApiResponse.success(Map.of("init_point", initPoint)));
    }
}
