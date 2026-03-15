package com.euphoria.controller;

import com.euphoria.dto.ApiResponse;
import com.euphoria.dto.ContentSectionDTO;
import com.euphoria.service.ContentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/content")
@RequiredArgsConstructor
public class ContentController {
    
    private final ContentService contentService;
    
    /**
     * Get all content sections (public)
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<ContentSectionDTO>>> getAllContent() {
        List<ContentSectionDTO> content = contentService.getAllContentSections();
        return ResponseEntity.ok(ApiResponse.success(content));
    }
    
    /**
     * Get content by key (public)
     */
    @GetMapping("/{sectionKey}")
    public ResponseEntity<ApiResponse<ContentSectionDTO>> getContentByKey(@PathVariable String sectionKey) {
        ContentSectionDTO content = contentService.getContentByKey(sectionKey);
        return ResponseEntity.ok(ApiResponse.success(content));
    }
    
    /**
     * Update content (admin only)
     */
    @PutMapping("/admin/{sectionKey}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ContentSectionDTO>> updateContent(
            @PathVariable String sectionKey,
            @Valid @RequestBody ContentSectionDTO dto
    ) {
        ContentSectionDTO content = contentService.updateContent(sectionKey, dto);
        return ResponseEntity.ok(ApiResponse.success("Contenido actualizado exitosamente", content));
    }
    
    /**
     * Create new content section (admin only)
     */
    @PostMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ContentSectionDTO>> createContent(@Valid @RequestBody ContentSectionDTO dto) {
        ContentSectionDTO content = contentService.createContent(dto);
        return ResponseEntity.ok(ApiResponse.success("Contenido creado exitosamente", content));
    }
}
