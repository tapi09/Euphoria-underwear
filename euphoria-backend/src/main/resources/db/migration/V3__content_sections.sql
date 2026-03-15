-- V3__content_sections.sql

CREATE TABLE IF NOT EXISTS content_sections (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    section_key VARCHAR(100) NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    content TEXT,
    image_url VARCHAR(500),
    display_order INT NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_section_key (section_key),
    INDEX idx_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed default About Us content
INSERT INTO content_sections (section_key, title, content, display_order, active) VALUES
('about_us_intro', 'Sobre Nosotros', 'Bienvenidos a Euphoria Underwear, tu tienda de lencería de confianza.', 1, TRUE),
('about_us_mission', 'Nuestra Misión', 'Ofrecer productos de la más alta calidad con diseños únicos y confortables.', 2, TRUE),
('about_us_values', 'Nuestros Valores', 'Calidad, confort y estilo en cada prenda.', 3, TRUE);
