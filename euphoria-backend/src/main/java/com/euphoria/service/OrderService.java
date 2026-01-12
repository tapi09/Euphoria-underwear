package com.euphoria.service;

import com.euphoria.dto.*;
import com.euphoria.entity.*;
import com.euphoria.exception.BadRequestException;
import com.euphoria.exception.NotFoundException;
import com.euphoria.repository.OrderRepository;
import com.euphoria.repository.ProductRepository;
import com.euphoria.repository.UserRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {
    
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;
    private final EmailService emailService;
    
    @Transactional
    public OrderDTO createOrder(CreateOrderDTO dto, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("Usuario no encontrado"));
        
        if (dto.getItems() == null || dto.getItems().isEmpty()) {
            throw new BadRequestException("El pedido debe contener al menos un producto");
        }
        
        Order order = Order.builder()
                .user(user)
                .status(OrderStatus.PENDING)
                .total(BigDecimal.ZERO)
                .items(new ArrayList<>())
                .build();
        
        try {
            order.setShippingAddress(objectMapper.writeValueAsString(dto.getShippingAddress()));
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Error procesando dirección", e);
        }
        
        order.setNotes(dto.getNotes());
        
        BigDecimal total = BigDecimal.ZERO;
        
        for (CreateOrderItemDTO itemDto : dto.getItems()) {
            Product product = productRepository.findById(itemDto.getProductId())
                    .orElseThrow(() -> new NotFoundException("Producto no encontrado: " + itemDto.getProductId()));
            
            if (!product.getActive()) {
                throw new BadRequestException("Producto no disponible: " + product.getName());
            }
            
            if (product.getStock() < itemDto.getQuantity()) {
                throw new BadRequestException("Stock insuficiente para: " + product.getName());
            }
            
            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .quantity(itemDto.getQuantity())
                    .price(product.getPrice())
                    .build();
            
            try {
                if (itemDto.getVariant() != null) {
                    orderItem.setVariantInfo(objectMapper.writeValueAsString(itemDto.getVariant()));
                }
                
                ProductDTO productSnapshot = ProductDTO.builder()
                        .id(product.getId())
                        .name(product.getName())
                        .mainImage(product.getMainImage())
                        .build();
                orderItem.setProductSnapshot(objectMapper.writeValueAsString(productSnapshot));
            } catch (JsonProcessingException e) {
                throw new RuntimeException("Error procesando variante", e);
            }
            
            order.getItems().add(orderItem);
            
            BigDecimal itemTotal = product.getPrice().multiply(new BigDecimal(itemDto.getQuantity()));
            total = total.add(itemTotal);
            
            product.setStock(product.getStock() - itemDto.getQuantity());
            productRepository.save(product);
        }
        
        order.setTotal(total);
        order = orderRepository.save(order);
        
        emailService.sendOrderConfirmation(user.getEmail(), order.getId());
        
        return convertToDTO(order);
    }
    
    @Transactional(readOnly = true)
    public List<OrderDTO> getUserOrders(Long userId) {
        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return orders.stream().map(this::convertToDTO).toList();
    }
    
    @Transactional(readOnly = true)
    public OrderDTO getOrderById(Long orderId, Long userId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new NotFoundException("Pedido no encontrado"));
        
        if (!order.getUser().getId().equals(userId)) {
            throw new BadRequestException("Acceso denegado");
        }
        
        return convertToDTO(order);
    }
    
    @Transactional(readOnly = true)
    public PageResponse<OrderDTO> getAllOrders(int page, int size) {
        Sort sort = Sort.by(Sort.Direction.DESC, "createdAt");
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Order> orderPage = orderRepository.findAll(pageable);
        
        List<OrderDTO> orders = orderPage.getContent().stream()
                .map(this::convertToDTO)
                .toList();
        
        return PageResponse.<OrderDTO>builder()
                .content(orders)
                .page(orderPage.getNumber())
                .size(orderPage.getSize())
                .totalElements(orderPage.getTotalElements())
                .totalPages(orderPage.getTotalPages())
                .last(orderPage.isLast())
                .build();
    }
    
    @Transactional
    public OrderDTO updateOrderStatus(Long orderId, OrderStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new NotFoundException("Pedido no encontrado"));
        
        order.setStatus(status);
        order = orderRepository.save(order);
        
        if (status == OrderStatus.SHIPPED) {
            emailService.sendShippingNotification(order.getUser().getEmail(), orderId);
}
    
    return convertToDTO(order);
}

private OrderDTO convertToDTO(Order order) {
    ShippingAddressDTO shippingAddress = null;
    
    try {
        if (order.getShippingAddress() != null) {
            shippingAddress = objectMapper.readValue(order.getShippingAddress(), ShippingAddressDTO.class);
        }
    } catch (JsonProcessingException e) {
        // Log error
    }
    
    List<OrderItemDTO> items = order.getItems().stream()
            .map(this::convertItemToDTO)
            .toList();
    
    return OrderDTO.builder()
            .id(order.getId())
            .userId(order.getUser().getId())
            .userEmail(order.getUser().getEmail())
            .items(items)
            .status(order.getStatus().name())
            .total(order.getTotal())
            .shippingAddress(shippingAddress)
            .mercadopagoId(order.getMercadopagoId())
            .paymentType(order.getPaymentType())
            .paymentStatus(order.getPaymentStatus())
            .trackingNumber(order.getTrackingNumber())
            .createdAt(order.getCreatedAt())
            .build();
}

private OrderItemDTO convertItemToDTO(OrderItem item) {
    ProductVariantDTO variant = null;
    
    try {
        if (item.getVariantInfo() != null) {
            variant = objectMapper.readValue(item.getVariantInfo(), ProductVariantDTO.class);
        }
    } catch (JsonProcessingException e) {
        // Log error
    }
    
    return OrderItemDTO.builder()
            .id(item.getId())
            .productId(item.getProduct().getId())
            .productName(item.getProduct().getName())
            .productImage(item.getProduct().getMainImage())
            .quantity(item.getQuantity())
            .price(item.getPrice())
            .variant(variant)
            .build();
}
}