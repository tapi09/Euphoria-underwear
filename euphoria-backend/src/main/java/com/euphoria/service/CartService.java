package com.euphoria.service;

import com.euphoria.dto.*;
import com.euphoria.entity.*;
import com.euphoria.exception.NotFoundException;
import com.euphoria.repository.CartRepository;
import com.euphoria.repository.ProductRepository;
import com.euphoria.repository.UserRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.SneakyThrows;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    @Transactional
    public CartDTO getCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        return mapToDTO(cart);
    }

    @Transactional
    public CartDTO addToCart(Long userId, AddToCartDTO request) {
        Cart cart = getOrCreateCart(userId);
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new NotFoundException("Producto no encontrado"));

        Optional<CartItem> existingItem = cart.getItems().stream()
                .filter(item -> item.getProduct().getId().equals(product.getId()) &&
                        Objects.equals(item.getVariantSku(), request.getVariantSku()))
                .findFirst();

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            item.setQuantity(item.getQuantity() + request.getQuantity());
        } else {
            CartItem newItem = CartItem.builder()
                    .cart(cart)
                    .product(product)
                    .quantity(request.getQuantity())
                    .variantSku(request.getVariantSku())
                    .build();
            cart.getItems().add(newItem);
        }

        cart = cartRepository.save(cart);
        return mapToDTO(cart);
    }

    @Transactional
    public CartDTO removeFromCart(Long userId, Long productId, String variantSku) {
        Cart cart = getOrCreateCart(userId);
        
        cart.getItems().removeIf(item -> 
            item.getProduct().getId().equals(productId) && 
            Objects.equals(item.getVariantSku(), variantSku)
        );

        cart = cartRepository.save(cart);
        return mapToDTO(cart);
    }

    @Transactional
    public CartDTO updateQuantity(Long userId, Long productId, String variantSku, Integer quantity) {
        if (quantity <= 0) {
            return removeFromCart(userId, productId, variantSku);
        }

        Cart cart = getOrCreateCart(userId);
        
        cart.getItems().stream()
                .filter(item -> item.getProduct().getId().equals(productId) &&
                        Objects.equals(item.getVariantSku(), variantSku))
                .findFirst()
                .ifPresent(item -> item.setQuantity(quantity));

        cart = cartRepository.save(cart);
        return mapToDTO(cart);
    }

    @Transactional
    public void clearCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        cart.getItems().clear();
        cartRepository.save(cart);
    }

    public CartDTO mergeCart(Long userId, List<AddToCartDTO> localItems) {
        if (localItems == null || localItems.isEmpty()) {
            return getCart(userId);
        }
        
        Cart cart = getOrCreateCart(userId);
        
        for (AddToCartDTO localItem : localItems) {
            Product product = productRepository.findById(localItem.getProductId()).orElse(null);
            if (product == null) continue;

            Optional<CartItem> existingItem = cart.getItems().stream()
                    .filter(item -> item.getProduct().getId().equals(product.getId()) &&
                            Objects.equals(item.getVariantSku(), localItem.getVariantSku()))
                    .findFirst();

            if (existingItem.isPresent()) {
                CartItem item = existingItem.get();
                // Strategy: Add local quantity to server quantity? Or Max?
                // Let's use addition logic as user might have added more.
                // But careful with refresh loops. 
                // For now: Max.
                 item.setQuantity(Math.max(item.getQuantity(), localItem.getQuantity()));
            } else {
                CartItem newItem = CartItem.builder()
                        .cart(cart)
                        .product(product)
                        .quantity(localItem.getQuantity())
                        .variantSku(localItem.getVariantSku())
                        .build();
                cart.getItems().add(newItem);
            }
        }
        
        cart = cartRepository.save(cart);
        return mapToDTO(cart);
    }

    private Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new NotFoundException("Usuario no encontrado"));
                    Cart newCart = Cart.builder().user(user).build();
                    return cartRepository.save(newCart);
                });
    }

    private CartDTO mapToDTO(Cart cart) {
        List<CartItemDTO> items = cart.getItems().stream()
                .map(this::mapItemToDTO)
                .collect(Collectors.toList());
        
        double total = items.stream()
                .mapToDouble(i -> i.getPrice() * i.getQuantity())
                .sum();

        return CartDTO.builder()
                .id(cart.getId())
                .userId(cart.getUser().getId())
                .items(items)
                .total(total)
                .build();
    }

    @SneakyThrows
    private CartItemDTO mapItemToDTO(CartItem item) {
        Product p = item.getProduct();
        
        List<String> images = new ArrayList<>();
        if (p.getImages() != null && !p.getImages().isEmpty()) {
             try {
                 images = objectMapper.readValue(p.getImages(), new TypeReference<List<String>>(){});
             } catch (Exception e) {}
        }

        List<ProductVariantDTO> variants = new ArrayList<>();
        if (p.getVariants() != null && !p.getVariants().isEmpty()) {
            try {
                variants = objectMapper.readValue(p.getVariants(), new TypeReference<List<ProductVariantDTO>>(){});
            } catch (Exception e) {}
        }

        ProductDTO productDTO = ProductDTO.builder()
                .id(p.getId())
                .name(p.getName())
                .slug(p.getSlug())
                .price(p.getPrice())
                .mainImage(p.getMainImage())
                .images(images)
                .variants(variants)
                .stock(p.getStock())
                .active(p.getActive())
                .build();

        return CartItemDTO.builder()
                .id(item.getId())
                .productId(p.getId())
                .productName(p.getName())
                .productSlug(p.getSlug())
                .price(p.getPrice().doubleValue())
                .mainImage(p.getMainImage())
                .quantity(item.getQuantity())
                .variantSku(item.getVariantSku())
                .product(productDTO)
                .build();
    }
}

