package com.euphoria.service;
import com.euphoria.dto.*;
import com.euphoria.entity.Product;
import com.euphoria.exception.NotFoundException;
import com.euphoria.repository.ProductRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductService {
    
    private final ProductRepository productRepository;
    private final ObjectMapper objectMapper;
    
    @Transactional(readOnly = true)
    public PageResponse<ProductDTO> getAllProducts(int page, int size, String sortBy, String category, 
                                                     BigDecimal minPrice, BigDecimal maxPrice, String search, boolean includeInactive) {
        Sort sort = Sort.by(Sort.Direction.DESC, sortBy != null ? sortBy : "createdAt");
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<Product> productPage;
        
        if (search != null && !search.isBlank()) {
            productPage = includeInactive 
                ? productRepository.searchProductsAll(search, pageable)
                : productRepository.searchProducts(search, pageable);
        } else if (category != null || minPrice != null || maxPrice != null) {
            productPage = includeInactive
                ? productRepository.findWithFiltersAll(category, minPrice, maxPrice, pageable)
                : productRepository.findWithFilters(category, minPrice, maxPrice, pageable);
        } else {
            productPage = includeInactive
                ? productRepository.findAll(pageable)
                : productRepository.findByActiveTrue(pageable);
        }
        
        List<ProductDTO> products = productPage.getContent().stream()
                .map(this::convertToDTO)
                .toList();
        
        return PageResponse.<ProductDTO>builder()
                .content(products)
                .page(productPage.getNumber())
                .size(productPage.getSize())
                .totalElements(productPage.getTotalElements())
                .totalPages(productPage.getTotalPages())
                .last(productPage.isLast())
                .build();
    }
    
    @Transactional(readOnly = true)
    public ProductDTO getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Producto no encontrado"));
        return convertToDTO(product);
    }
    
    @Transactional(readOnly = true)
    public ProductDTO getProductBySlug(String slug) {
        Product product = productRepository.findBySlug(slug)
                .orElseThrow(() -> new NotFoundException("Producto no encontrado"));
        return convertToDTO(product);
    }
    
    @Transactional
    public ProductDTO createProduct(CreateProductDTO dto) {
        String slug = generateSlug(dto.getName());
        
        Product product = Product.builder()
                .name(dto.getName())
                .slug(slug)
                .description(dto.getDescription())
                .price(dto.getPrice())
                .category(dto.getCategory())
                .mainImage(dto.getMainImage())
                .stock(dto.getStock())
                .active(true)
                .metaTitle(dto.getMetaTitle() != null ? dto.getMetaTitle() : dto.getName())
                .metaDescription(dto.getMetaDescription())
                .build();
        
        try {
            if (dto.getImages() != null) {
                product.setImages(objectMapper.writeValueAsString(dto.getImages()));
            }
            if (dto.getVariants() != null) {
                product.setVariants(objectMapper.writeValueAsString(dto.getVariants()));
            }
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Error procesando JSON", e);
        }
        
        product = productRepository.save(product);
        log.info("✅ Producto creado: {} (ID: {})", product.getName(), product.getId());
        return convertToDTO(product);
    }
    
    @Transactional
    public ProductDTO updateProduct(Long id, UpdateProductDTO dto) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Producto no encontrado"));
        
        if (dto.getName() != null) {
            product.setName(dto.getName());
            product.setSlug(generateSlug(dto.getName()));
        }
        if (dto.getDescription() != null) {
            product.setDescription(dto.getDescription());
        }
        if (dto.getPrice() != null) {
            product.setPrice(dto.getPrice());
        }
        if (dto.getCategory() != null) {
            product.setCategory(dto.getCategory());
        }
        if (dto.getMainImage() != null) {
            product.setMainImage(dto.getMainImage());
        }
        if (dto.getStock() != null) {
            product.setStock(dto.getStock());
        }
        if (dto.getActive() != null) {
            product.setActive(dto.getActive());
        }
        if (dto.getMetaTitle() != null) {
            product.setMetaTitle(dto.getMetaTitle());
        }
        if (dto.getMetaDescription() != null) {
            product.setMetaDescription(dto.getMetaDescription());
        }
        
        try {
            if (dto.getImages() != null) {
                product.setImages(objectMapper.writeValueAsString(dto.getImages()));
            }
            if (dto.getVariants() != null) {
                product.setVariants(dto.getVariants());
            }
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Error procesando JSON", e);
        }
        
        product = productRepository.save(product);
        log.info("✅ Producto actualizado: {} (ID: {})", product.getName(), product.getId());
        return convertToDTO(product);
    }
    
    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Producto no encontrado"));
        product.setActive(false);
        productRepository.save(product);
        log.info("🗑️  Producto desactivado (soft delete): {} (ID: {})", product.getName(), product.getId());
    }
    
    @Transactional
    public ProductDTO toggleProductActive(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Producto no encontrado"));
        product.setActive(!product.getActive());
        product = productRepository.save(product);
        log.info("🔄 Producto {} {}: {} (ID: {})", 
            product.getActive() ? "activado" : "desactivado",
            product.getActive() ? "✅" : "❌",
            product.getName(), 
            product.getId()
        );
        return convertToDTO(product);
    }
    
    @Transactional
    public ProductDTO updateStock(Long id, Integer stock) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Producto no encontrado"));
        Integer oldStock = product.getStock();
        product.setStock(stock);
        product = productRepository.save(product);
        log.info("📦 Stock actualizado: {} - {} → {} unidades", product.getName(), oldStock, stock);
        return convertToDTO(product);
    }
    
    private ProductDTO convertToDTO(Product product) {
        List<String> images = Collections.emptyList();
        List<ProductVariantDTO> variants = Collections.emptyList();
        
        try {
            if (product.getImages() != null) {
                images = objectMapper.readValue(product.getImages(), new TypeReference<>() {});
            }
            if (product.getVariants() != null) {
                variants = objectMapper.readValue(product.getVariants(), new TypeReference<>() {});
            }
        } catch (JsonProcessingException e) {
            log.warn("⚠️  Error al parsear JSON para producto {}: {}", product.getId(), e.getMessage());
        }
        
        return ProductDTO.builder()
                .id(product.getId())
                .name(product.getName())
                .slug(product.getSlug())
                .description(product.getDescription())
                .price(product.getPrice())
                .category(product.getCategory())
                .mainImage(product.getMainImage())
                .images(images)
                .variants(variants)
                .stock(product.getStock())
                .active(product.getActive())
                .metaTitle(product.getMetaTitle())
                .metaDescription(product.getMetaDescription())
                .createdAt(product.getCreatedAt())
                .build();
    }
    
    private String generateSlug(String name) {
        return name.toLowerCase()
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-")
                .trim();
    }
}