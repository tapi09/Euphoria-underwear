package com.euphoria.service;

import com.euphoria.dto.CategoryDTO;
import com.euphoria.dto.CreateCategoryDTO;
import com.euphoria.entity.Category;
import com.euphoria.exception.NotFoundException;
import com.euphoria.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class CategoryService {
    
    private final CategoryRepository categoryRepository;
    
    @Transactional(readOnly = true)
    public List<CategoryDTO> getAllCategories() {
        return categoryRepository.findByActiveTrue().stream()
                .map(this::convertToDTO)
                .toList();
    }
    
    @Transactional(readOnly = true)
    public CategoryDTO getCategoryBySlug(String slug) {
        Category category = categoryRepository.findBySlug(slug)
                .orElseThrow(() -> new NotFoundException("Categoría no encontrada"));
        return convertToDTO(category);
    }
    
    @Transactional
    public CategoryDTO createCategory(CreateCategoryDTO dto) {
        String slug = generateSlug(dto.getName());
        
        Category category = Category.builder()
                .name(dto.getName())
                .slug(slug)
                .description(dto.getDescription())
                .imageUrl(dto.getImageUrl())
                .active(dto.getActive() != null ? dto.getActive() : true)
                .build();
        
        category = categoryRepository.save(category);
        log.info("✅ Categoría creada: {} (ID: {})", category.getName(), category.getId());
        return convertToDTO(category);
    }
    
    @Transactional
    public CategoryDTO updateCategory(Long id, CreateCategoryDTO dto) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Categoría no encontrada"));
        
        category.setName(dto.getName());
        category.setSlug(generateSlug(dto.getName()));
        category.setDescription(dto.getDescription());
        category.setImageUrl(dto.getImageUrl());
        if (dto.getActive() != null) {
            category.setActive(dto.getActive());
        }
        
        category = categoryRepository.save(category);
        log.info("✅ Categoría actualizada: {} (ID: {})", category.getName(), category.getId());
        return convertToDTO(category);
    }
    
    @Transactional
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Categoría no encontrada"));
        category.setActive(false);
        categoryRepository.save(category);
        log.info("🗑️  Categoría desactivada (soft delete): {} (ID: {})", category.getName(), category.getId());
    }
    
    @Transactional
    public CategoryDTO toggleCategoryActive(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Categoría no encontrada"));
        category.setActive(!category.getActive());
        category = categoryRepository.save(category);
        log.info("🔄 Categoría {} {}: {} (ID: {})", 
            category.getActive() ? "activada" : "desactivada",
            category.getActive() ? "✅" : "❌",
            category.getName(), 
            category.getId()
        );
        return convertToDTO(category);
    }
    
    private CategoryDTO convertToDTO(Category category) {
        return CategoryDTO.builder()
                .id(category.getId())
                .name(category.getName())
                .slug(category.getSlug())
                .description(category.getDescription())
                .imageUrl(category.getImageUrl())
                .active(category.getActive())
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