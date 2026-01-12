-- V2__seed_data.sql

-- Admin user (password: Admin123!)
INSERT INTO users (email, password, first_name, last_name, user_role, active) VALUES
('admin@euphoria.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyE8dFlLKxwK', 'Admin', 'Euphoria', 'ADMIN', TRUE);

-- Categories
INSERT INTO categories (name, slug, description, active) VALUES
('Conjuntos', 'conjuntos', 'Conjuntos de lencería femenina', TRUE),
('Bombachas', 'bombachas', 'Bombachas y culotes', TRUE),
('Corpiños', 'corpinos', 'Corpiños y sostenes', TRUE),
('Bikinis', 'bikinis', 'Bikinis y trajes de baño', TRUE);

-- Sample products
INSERT INTO products (name, slug, description, price, category, main_image, images, variants, stock, active, meta_title, meta_description) VALUES
('Conjunto Encaje Negro', 'conjunto-encaje-negro', 'Hermoso conjunto de encaje negro con detalles delicados', 8500.00, 'conjuntos', 'https://images.unsplash.com/photo-1566206091558-7f218b696731?w=800', 
'["https://images.unsplash.com/photo-1566206091558-7f218b696731?w=800", "https://images.unsplash.com/photo-1566206091558-7f218b696731?w=800"]',
'[{"size":"S","color":"Negro","stock":10,"sku":"CNJ-ENC-NEG-S"},{"size":"M","color":"Negro","stock":15,"sku":"CNJ-ENC-NEG-M"},{"size":"L","color":"Negro","stock":8,"sku":"CNJ-ENC-NEG-L"}]',
33, TRUE, 'Conjunto Encaje Negro | Euphoria Underwear', 'Conjunto de encaje negro premium. Elegante y sensual.'),

('Bombacha Colaless Roja', 'bombacha-colaless-roja', 'Bombacha colaless de microfibra en color rojo intenso', 2500.00, 'bombachas', 'https://images.unsplash.com/photo-1583846499230-b2c3c4e5c5f0?w=800',
'["https://images.unsplash.com/photo-1583846499230-b2c3c4e5c5f0?w=800"]',
'[{"size":"S","color":"Rojo","stock":20,"sku":"BOM-COL-ROJ-S"},{"size":"M","color":"Rojo","stock":25,"sku":"BOM-COL-ROJ-M"},{"size":"L","color":"Rojo","stock":15,"sku":"BOM-COL-ROJ-L"}]',
60, TRUE, 'Bombacha Colaless Roja | Euphoria', 'Colaless de microfibra premium en rojo intenso.'),

('Corpiño Push Up Blanco', 'corpino-push-up-blanco', 'Corpiño con push up y encaje, ideal para uso diario', 4500.00, 'corpinos', 'https://images.unsplash.com/photo-1574623812197-ce8f8b4e9f9b?w=800',
'["https://images.unsplash.com/photo-1574623812197-ce8f8b4e9f9b?w=800"]',
'[{"size":"85","color":"Blanco","stock":12,"sku":"COR-PSH-BLA-85"},{"size":"90","color":"Blanco","stock":18,"sku":"COR-PSH-BLA-90"},{"size":"95","color":"Blanco","stock":10,"sku":"COR-PSH-BLA-95"}]',
40, TRUE, 'Corpiño Push Up Blanco | Euphoria', 'Corpiño con push up y encaje delicado en blanco.'),

('Bikini Animal Print', 'bikini-animal-print', 'Bikini estampado animal print, ideal para el verano', 6500.00, 'bikinis', 'https://images.unsplash.com/photo-1582639590011-f5a8416d1101?w=800',
'["https://images.unsplash.com/photo-1582639590011-f5a8416d1101?w=800"]',
'[{"size":"S","color":"Animal Print","stock":15,"sku":"BIK-ANI-PRT-S"},{"size":"M","color":"Animal Print","stock":20,"sku":"BIK-ANI-PRT-M"},{"size":"L","color":"Animal Print","stock":12,"sku":"BIK-ANI-PRT-L"}]',
47, TRUE, 'Bikini Animal Print | Euphoria', 'Bikini con estampado animal print para el verano.');