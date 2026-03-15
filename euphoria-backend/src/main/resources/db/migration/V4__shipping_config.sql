-- V4__shipping_config.sql

CREATE TABLE IF NOT EXISTS shipping_config (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    config_key VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    estimated_days INT,
    free_shipping_threshold DECIMAL(10, 2),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_config_key (config_key),
    INDEX idx_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed default shipping options
INSERT INTO shipping_config (config_key, name, description, price, estimated_days, free_shipping_threshold, active) VALUES
('standard_shipping', 'Envío Estándar', 'Envío a domicilio en 5-7 días hábiles', 1500.00, 7, 15000.00, TRUE),
('express_shipping', 'Envío Express', 'Envío rápido en 2-3 días hábiles', 3000.00, 3, NULL, TRUE);
