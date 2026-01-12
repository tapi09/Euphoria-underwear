package com.euphoria.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders", indexes = {
    @Index(name = "idx_user", columnList = "user_id"),
    @Index(name = "idx_status", columnList = "status"),
    @Index(name = "idx_mercadopago", columnList = "mercadopago_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();
    
    @Enumerated(EnumType.STRING)
    @Column(
        name = "order_status", 
        nullable = false, 
        length = 30,
        columnDefinition = "VARCHAR(30)"  // ← ESTO FUERZA VARCHAR
    )
    private OrderStatus status = OrderStatus.PENDING;
    
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal total;
    
    @Column(name = "shipping_address", columnDefinition = "JSON")
    private String shippingAddress;
    
    @Column(name = "mercadopago_id", length = 100)
    private String mercadopagoId;
    
    @Column(name = "mercadopago_preference_id", length = 100)
    private String mercadopagoPreferenceId;
    
    @Column(name = "payment_type", length = 50)
    private String paymentType;
    
    @Column(name = "payment_status", length = 50)
    private String paymentStatus;
    
    @Column(name = "tracking_number", length = 100)
    private String trackingNumber;
    
    @Column(columnDefinition = "TEXT")
    private String notes;
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
