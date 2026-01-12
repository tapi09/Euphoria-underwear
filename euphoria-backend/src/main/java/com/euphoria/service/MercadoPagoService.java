package com.euphoria.service;

import com.euphoria.dto.OrderDTO;
import com.euphoria.dto.OrderItemDTO;
import com.euphoria.entity.Order;
import com.euphoria.entity.OrderStatus;
import com.euphoria.exception.BadRequestException;
import com.euphoria.exception.NotFoundException;
import com.euphoria.repository.OrderRepository;
import com.mercadopago.MercadoPagoConfig;
import com.mercadopago.client.preference.PreferenceBackUrlsRequest;
import com.mercadopago.client.preference.PreferenceClient;
import com.mercadopago.client.preference.PreferenceItemRequest;
import com.mercadopago.client.preference.PreferenceRequest;
import com.mercadopago.exceptions.MPApiException;
import com.mercadopago.exceptions.MPException;
import com.mercadopago.resources.preference.Preference;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class MercadoPagoService {
    
    private final OrderRepository orderRepository;
    
    @Value("${app.mercadopago.access-token}")
    private String accessToken;
    
    @Value("${app.frontend.url}")
    private String frontendUrl;
    
    @Transactional
    public String createPreference(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new NotFoundException("Pedido no encontrado"));
        
        if (order.getStatus() != OrderStatus.PENDING) {
            throw new BadRequestException("El pedido ya fue procesado");
        }
        
        MercadoPagoConfig.setAccessToken(accessToken);
        
        List<PreferenceItemRequest> items = new ArrayList<>();
        
        for (var orderItem : order.getItems()) {
            PreferenceItemRequest itemRequest = PreferenceItemRequest.builder()
                    .id(orderItem.getProduct().getId().toString())
                    .title(orderItem.getProduct().getName())
                    .description(orderItem.getProduct().getDescription())
                    .pictureUrl(orderItem.getProduct().getMainImage())
                    .categoryId("fashion")
                    .quantity(orderItem.getQuantity())
                    .currencyId("ARS")
                    .unitPrice(orderItem.getPrice())
                    .build();
            
            items.add(itemRequest);
        }
        
        PreferenceBackUrlsRequest backUrls = PreferenceBackUrlsRequest.builder()
                .success(frontendUrl + "/checkout/success")
                .failure(frontendUrl + "/checkout/failure")
                .pending(frontendUrl + "/checkout/pending")
                .build();
        
        PreferenceRequest preferenceRequest = PreferenceRequest.builder()
                .items(items)
                .backUrls(backUrls)
                .autoReturn("approved")
                .externalReference(orderId.toString())
                .statementDescriptor("EUPHORIA UNDERWEAR")
                .notificationUrl(frontendUrl.replace("http://", "https://") + "/api/webhooks/mercadopago")
                .build();
        
        try {
            PreferenceClient client = new PreferenceClient();
            Preference preference = client.create(preferenceRequest);
            
            order.setMercadopagoPreferenceId(preference.getId());
            order.setStatus(OrderStatus.PAYMENT_PROCESSING);
            orderRepository.save(order);
            
            return preference.getInitPoint();
            
        } catch (MPException | MPApiException e) {
            log.error("Error creating MercadoPago preference: ", e);
            throw new RuntimeException("Error al crear preferencia de pago", e);
        }
    }
    
    @Transactional
    public void processWebhook(String preferenceId, String paymentStatus, String paymentId, String paymentType) {
        Order order = orderRepository.findByMercadopagoPreferenceId(preferenceId)
                .orElseThrow(() -> new NotFoundException("Pedido no encontrado"));
        
        order.setMercadopagoId(paymentId);
        order.setPaymentStatus(paymentStatus);
        order.setPaymentType(paymentType);
        
        if ("approved".equals(paymentStatus)) {
            order.setStatus(OrderStatus.PAID);
        } else if ("rejected".equals(paymentStatus) || "cancelled".equals(paymentStatus)) {
            order.setStatus(OrderStatus.CANCELLED);
            restoreStock(order);
        } else {
            order.setStatus(OrderStatus.PAYMENT_PROCESSING);
        }
        
        orderRepository.save(order);
        log.info("Webhook processed for order: {} - Status: {}", order.getId(), paymentStatus);
    }
    
    private void restoreStock(Order order) {
        for (var orderItem : order.getItems()) {
            var product = orderItem.getProduct();
            product.setStock(product.getStock() + orderItem.getQuantity());
        }
    }
}