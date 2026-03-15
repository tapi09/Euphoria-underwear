package com.euphoria.controller;

import com.euphoria.dto.ApiResponse;
import com.euphoria.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Slf4j
public class FileUploadController {

    private final FileStorageService fileStorageService;

    /**
     * Upload single image (admin only)
     */
    @PostMapping("/admin/upload/image")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadImage(
            @RequestParam("file") MultipartFile file
    ) {
        log.info("📤 Recibida solicitud de upload de imagen: {}", file.getOriginalFilename());
        
        String fileUrl = fileStorageService.storeFile(file);
        
        Map<String, String> response = new HashMap<>();
        response.put("url", fileUrl);
        response.put("filename", file.getOriginalFilename());
        
        return ResponseEntity.ok(ApiResponse.success("Imagen subida exitosamente", response));
    }

    /**
     * Upload multiple images (admin only)
     */
    @PostMapping("/admin/upload/images")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, List<String>>>> uploadImages(
            @RequestParam("files") List<MultipartFile> files
    ) {
        log.info("📤 Recibida solicitud de upload de {} imágenes", files.size());
        
        List<String> fileUrls = fileStorageService.storeFiles(files);
        
        Map<String, List<String>> response = new HashMap<>();
        response.put("urls", fileUrls);
        
        return ResponseEntity.ok(
            ApiResponse.success(
                String.format("%d imágenes subidas exitosamente", fileUrls.size()), 
                response
            )
        );
    }

    /**
     * Serve uploaded files (public)
     */
    @GetMapping("/uploads/{filename:.+}")
    public ResponseEntity<Resource> serveFile(@PathVariable String filename) {
        try {
            Path filePath = Paths.get("uploads").resolve(filename).normalize();
            Resource resource = new UrlResource(filePath.toUri());
            
            if (resource.exists() && resource.isReadable()) {
                // Determinar content type
                String contentType = "application/octet-stream";
                if (filename.endsWith(".jpg") || filename.endsWith(".jpeg")) {
                    contentType = "image/jpeg";
                } else if (filename.endsWith(".png")) {
                    contentType = "image/png";
                } else if (filename.endsWith(".webp")) {
                    contentType = "image/webp";
                }
                
                return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CACHE_CONTROL, "public, max-age=31536000")
                    .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            log.error("Error al servir archivo: {}", filename, e);
            return ResponseEntity.notFound().build();
        }
    }
}
