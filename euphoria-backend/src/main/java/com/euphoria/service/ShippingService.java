package com.euphoria.service;

import com.euphoria.dto.ShippingConfigDTO;
import com.euphoria.entity.ShippingConfig;
import com.euphoria.exception.NotFoundException;
import com.euphoria.repository.ShippingConfigRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ShippingService {
    
    private final ShippingConfigRepository shippingConfigRepository;
    
    @Transactional(readOnly = true)
    public List<ShippingConfigDTO> getAllShippingOptions() {
        return shippingConfigRepository.findByActiveTrue().stream()
                .map(this::convertToDTO)
                .toList();
    }
    
    @Transactional(readOnly = true)
    public ShippingConfigDTO getShippingByKey(String configKey) {
        ShippingConfig config = shippingConfigRepository.findByConfigKey(configKey)
                .orElseThrow(() -> new NotFoundException("Configuración de envío no encontrada"));
        return convertToDTO(config);
    }
    
    @Transactional
    public ShippingConfigDTO updateShipping(String configKey, ShippingConfigDTO dto) {
        ShippingConfig config = shippingConfigRepository.findByConfigKey(configKey)
                .orElseThrow(() -> new NotFoundException("Configuración de envío no encontrada"));
        
        config.setName(dto.getName());
        config.setDescription(dto.getDescription());
        config.setPrice(dto.getPrice());
        if (dto.getEstimatedDays() != null) {
            config.setEstimatedDays(dto.getEstimatedDays());
        }
        if (dto.getFreeShippingThreshold() != null) {
            config.setFreeShippingThreshold(dto.getFreeShippingThreshold());
        }
        if (dto.getActive() != null) {
            config.setActive(dto.getActive());
        }
        
        config = shippingConfigRepository.save(config);
        log.info("✅ Configuración de envío actualizada: {} (Key: {}, Precio: ${})", 
            config.getName(), configKey, config.getPrice());
        return convertToDTO(config);
    }
    
    @Transactional
    public ShippingConfigDTO createShipping(ShippingConfigDTO dto) {
        ShippingConfig config = ShippingConfig.builder()
                .configKey(dto.getConfigKey())
                .name(dto.getName())
                .description(dto.getDescription())
                .price(dto.getPrice())
                .estimatedDays(dto.getEstimatedDays())
                .freeShippingThreshold(dto.getFreeShippingThreshold())
                .active(dto.getActive() != null ? dto.getActive() : true)
                .build();
        
        config = shippingConfigRepository.save(config);
        log.info("✅ Configuración de envío creada: {} (Key: {})", config.getName(), config.getConfigKey());
        return convertToDTO(config);
    }
    
    private ShippingConfigDTO convertToDTO(ShippingConfig config) {
        return ShippingConfigDTO.builder()
                .id(config.getId())
                .configKey(config.getConfigKey())
                .name(config.getName())
                .description(config.getDescription())
                .price(config.getPrice())
                .estimatedDays(config.getEstimatedDays())
                .freeShippingThreshold(config.getFreeShippingThreshold())
                .active(config.getActive())
                .build();
    }
}
