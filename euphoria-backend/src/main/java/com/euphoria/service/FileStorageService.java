package com.euphoria.service;

import com.euphoria.exception.BadRequestException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
@Slf4j
public class FileStorageService {

    @Value("${app.upload.directory:/app/uploads}")
    private String uploadDirectory;

    @Value("${app.upload.max-file-size:5242880}")
    private long maxFileSize;

    @Value("${app.upload.allowed-types:image/jpeg,image/png,image/webp}")
    private String allowedTypesString;

    private Path uploadPath;
    private List<String> allowedTypes;

    @PostConstruct
    public void init() {
        try {
            uploadPath = Paths.get(uploadDirectory).toAbsolutePath().normalize();
            Files.createDirectories(uploadPath);
            
            allowedTypes = Arrays.asList(allowedTypesString.split(","));
            
            log.info("✅ FileStorageService inicializado");
            log.info("📁 Directorio de uploads: {}", uploadPath);
            log.info("📏 Tamaño máximo: {} bytes ({} MB)", maxFileSize, maxFileSize / 1024 / 1024);
            log.info("🖼️  Tipos permitidos: {}", allowedTypes);
            
        } catch (IOException e) {
            log.error("❌ Error al crear directorio de uploads", e);
            throw new RuntimeException("No se pudo crear el directorio de uploads", e);
        }
    }

    /**
     * Guarda un archivo y retorna la URL relativa
     */
    public String storeFile(MultipartFile file) {
        // Validar que el archivo no esté vacío
        if (file.isEmpty()) {
            throw new BadRequestException("El archivo está vacío");
        }

        // Validar tamaño
        if (file.getSize() > maxFileSize) {
            throw new BadRequestException(
                String.format("El archivo excede el tamaño máximo permitido de %d MB", 
                    maxFileSize / 1024 / 1024)
            );
        }

        // Validar tipo de archivo
        String contentType = file.getContentType();
        if (contentType == null || !allowedTypes.contains(contentType)) {
            throw new BadRequestException(
                "Tipo de archivo no permitido. Solo se permiten: " + String.join(", ", allowedTypes)
            );
        }

        // Sanitizar nombre de archivo
        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename());
        
        // Validar nombre de archivo
        if (originalFilename.contains("..")) {
            throw new BadRequestException("El nombre del archivo contiene una secuencia de ruta inválida");
        }

        try {
            // Generar nombre único
            String extension = getFileExtension(originalFilename);
            String filename = UUID.randomUUID().toString() + extension;
            
            // Guardar archivo
            Path targetLocation = uploadPath.resolve(filename);
            
            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, targetLocation, StandardCopyOption.REPLACE_EXISTING);
            }
            
            log.info("✅ Archivo guardado: {}", filename);
            
            // Retornar URL relativa
            return "/uploads/" + filename;
            
        } catch (IOException e) {
            log.error("❌ Error al guardar archivo", e);
            throw new RuntimeException("Error al guardar el archivo", e);
        }
    }

    /**
     * Guarda múltiples archivos
     */
    public List<String> storeFiles(List<MultipartFile> files) {
        if (files == null || files.isEmpty()) {
            throw new BadRequestException("No se proporcionaron archivos");
        }

        return files.stream()
            .map(this::storeFile)
            .toList();
    }

    /**
     * Elimina un archivo
     */
    public void deleteFile(String fileUrl) {
        try {
            // Extraer nombre de archivo de la URL
            String filename = fileUrl.substring(fileUrl.lastIndexOf("/") + 1);
            Path filePath = uploadPath.resolve(filename);
            
            Files.deleteIfExists(filePath);
            log.info("🗑️  Archivo eliminado: {}", filename);
            
        } catch (IOException e) {
            log.error("❌ Error al eliminar archivo: {}", fileUrl, e);
            // No lanzar excepción, solo loguear
        }
    }

    /**
     * Obtiene la extensión del archivo
     */
    private String getFileExtension(String filename) {
        int lastDotIndex = filename.lastIndexOf(".");
        if (lastDotIndex == -1) {
            return "";
        }
        return filename.substring(lastDotIndex);
    }

    /**
     * Verifica si un archivo existe
     */
    public boolean fileExists(String fileUrl) {
        try {
            String filename = fileUrl.substring(fileUrl.lastIndexOf("/") + 1);
            Path filePath = uploadPath.resolve(filename);
            return Files.exists(filePath);
        } catch (Exception e) {
            return false;
        }
    }
}
