package com.euphoria.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CartItemDTO {
    private Long id;
    private Long productId;
    private String productName;
    private String productSlug;
    private Double price;
    private String mainImage;
    private Integer quantity;
    private String variantSku;
    // We can add more product details if needed by frontend, but usually it fetches product data or we embed validation.
    // Frontend CartItem has 'product' object.
    private ProductDTO product; 
}
