package com.euphoria.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class OrderDTO {
    private Long id;
    private Long userId;
    private String userEmail;
    private List<OrderItemDTO> items;
    private String status;
    private BigDecimal total;
    private ShippingAddressDTO shippingAddress;
    private String mercadopagoId;
    private String paymentType;
    private String paymentStatus;
    private String trackingNumber;
    private LocalDateTime createdAt;
}