package com.euphoria.service;

import com.euphoria.dto.ContentSectionDTO;
import com.euphoria.entity.ContentSection;
import com.euphoria.exception.NotFoundException;
import com.euphoria.repository.ContentSectionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ContentService {
    
    private final ContentSectionRepository contentSectionRepository;
    
    @Transactional(readOnly = true)
    public List<ContentSectionDTO> getAllContentSections() {
        return contentSectionRepository.findByActiveTrueOrderByDisplayOrderAsc().stream()
                .map(this::convertToDTO)
                .toList();
    }
    
    @Transactional(readOnly = true)
    public ContentSectionDTO getContentByKey(String sectionKey) {
        ContentSection section = contentSectionRepository.findBySectionKey(sectionKey)
                .orElseThrow(() -> new NotFoundException("Sección de contenido no encontrada"));
        return convertToDTO(section);
    }
    
    @Transactional
    public ContentSectionDTO updateContent(String sectionKey, ContentSectionDTO dto) {
        ContentSection section = contentSectionRepository.findBySectionKey(sectionKey)
                .orElseThrow(() -> new NotFoundException("Sección de contenido no encontrada"));
        
        section.setTitle(dto.getTitle());
        section.setContent(dto.getContent());
        if (dto.getImageUrl() != null) {
            section.setImageUrl(dto.getImageUrl());
        }
        if (dto.getDisplayOrder() != null) {
            section.setDisplayOrder(dto.getDisplayOrder());
        }
        
        section = contentSectionRepository.save(section);
        log.info("✅ Contenido actualizado: {} (Key: {})", section.getTitle(), sectionKey);
        return convertToDTO(section);
    }
    
    @Transactional
    public ContentSectionDTO createContent(ContentSectionDTO dto) {
        ContentSection section = ContentSection.builder()
                .sectionKey(dto.getSectionKey())
                .title(dto.getTitle())
                .content(dto.getContent())
                .imageUrl(dto.getImageUrl())
                .displayOrder(dto.getDisplayOrder() != null ? dto.getDisplayOrder() : 0)
                .active(dto.getActive() != null ? dto.getActive() : true)
                .build();
        
        section = contentSectionRepository.save(section);
        log.info("✅ Contenido creado: {} (Key: {})", section.getTitle(), section.getSectionKey());
        return convertToDTO(section);
    }
    
    private ContentSectionDTO convertToDTO(ContentSection section) {
        return ContentSectionDTO.builder()
                .id(section.getId())
                .sectionKey(section.getSectionKey())
                .title(section.getTitle())
                .content(section.getContent())
                .imageUrl(section.getImageUrl())
                .displayOrder(section.getDisplayOrder())
                .active(section.getActive())
                .build();
    }
}
