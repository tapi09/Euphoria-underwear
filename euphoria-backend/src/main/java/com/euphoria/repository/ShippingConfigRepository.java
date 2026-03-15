package com.euphoria.repository;

import com.euphoria.entity.ShippingConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ShippingConfigRepository extends JpaRepository<ShippingConfig, Long> {
    Optional<ShippingConfig> findByConfigKey(String configKey);
    List<ShippingConfig> findByActiveTrue();
}
