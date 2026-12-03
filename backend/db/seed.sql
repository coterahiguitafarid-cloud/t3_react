-- ============================================================
-- Motora - Datos de prueba (seed)
-- Idempotente: se puede ejecutar varias veces sin duplicar.
-- Ejecutar con: npm run db:seed
-- ============================================================

-- Categorias (las 6 familias que ya usa el frontend) ---------
INSERT INTO categories (name, slug, description) VALUES
  ('Deportivas', 'deportivas', 'Ingenieria de precision para sentir cada curva.'),
  ('Naked',      'naked',      'Diseno puro, caracter urbano y libertad total.'),
  ('Aventura',   'aventura',   'Kilometros por delante. Ningun camino fuera de alcance.'),
  ('Touring',    'touring',    'Confort y potencia para viajes sin limites.'),
  ('Custom',     'custom',     'Estilo unico, personalidad inconfundible.'),
  ('Electricas', 'electricas', 'Futuro silencioso, aceleracion instantanea.')
ON CONFLICT (slug) DO NOTHING;

-- Marcas ----------------------------------------------------
INSERT INTO brands (name, slug, country, logo_url) VALUES
  ('Honda',           'honda',           'Japon',  'https://logo.clearbit.com/honda.com'),
  ('Yamaha',          'yamaha',          'Japon',  'https://logo.clearbit.com/yamaha-motor.com'),
  ('Kawasaki',        'kawasaki',        'Japon',  'https://logo.clearbit.com/kawasaki-motors.com'),
  ('BMW Motorrad',    'bmw-motorrad',    'Alemania','https://logo.clearbit.com/bmw-motorrad.com'),
  ('Ducati',          'ducati',          'Italia', 'https://logo.clearbit.com/ducati.com'),
  ('KTM',             'ktm',             'Austria','https://logo.clearbit.com/ktm.com'),
  ('Triumph',         'triumph',         'Reino Unido','https://logo.clearbit.com/triumphmotorcycles.com'),
  ('Harley-Davidson', 'harley-davidson', 'EE.UU.', 'https://logo.clearbit.com/harley-davidson.com'),
  ('Royal Enfield',   'royal-enfield',   'India',  'https://logo.clearbit.com/royalenfield.com'),
  ('Zero Motorcycles','zero-motorcycles','EE.UU.', 'https://logo.clearbit.com/zeromotorcycles.com')
ON CONFLICT (slug) DO NOTHING;

-- Motos -----------------------------------------------------
-- Se resuelven brand_id / category_id por slug para evitar ids fijos.
INSERT INTO motorcycles (
  slug, name, brand_id, category_id, year, price,
  engine_cc, power_hp, torque_nm, weight_kg, seat_height_mm, transmission,
  fuel_type, description, image_url, status, featured, stock
)
SELECT v.slug, v.name, b.id, c.id, v.year, v.price,
       v.engine_cc, v.power_hp, v.torque_nm, v.weight_kg, v.seat_height_mm, v.transmission,
       v.fuel_type, v.description, v.image_url, v.status::moto_status, v.featured, v.stock
FROM (VALUES
  ('honda-cbr1000rr-r-fireblade', 'CBR1000RR-R Fireblade', 'honda', 'deportivas', 2025, 24990.00,
   1000, 217.0, 113.0, 201.0, 830, '6 velocidades', 'gasolina',
   'Replica de competicion con motor de cuatro cilindros y aerodinamica derivada de MotoGP.',
   'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1200&q=80', 'disponible', true, 3),

  ('yamaha-yzf-r1', 'YZF-R1', 'yamaha', 'deportivas', 2025, 22990.00,
   998, 200.0, 113.0, 201.0, 855, '6 velocidades', 'gasolina',
   'La R1 lleva la tecnologia de MotoGP a la calle con motor crossplane.',
   'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80', 'disponible', true, 2),

  ('ducati-panigale-v4', 'Panigale V4', 'ducati', 'deportivas', 2025, 27990.00,
   1103, 215.5, 124.0, 195.0, 850, '6 velocidades', 'gasolina',
   'Bicilindrica italiana con ADN de superbike y electronica de ultima generacion.',
   'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1200&q=80', 'disponible', true, 1),

  ('kawasaki-ninja-zx-10r', 'Ninja ZX-10R', 'kawasaki', 'deportivas', 2024, 19990.00,
   998, 203.0, 114.9, 207.0, 835, '6 velocidades', 'gasolina',
   'Superbike de referencia en el Mundial de Superbikes, lista para circuito.',
   'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=1200&q=80', 'reservada', false, 1),

  ('bmw-s1000rr', 'S 1000 RR', 'bmw-motorrad', 'deportivas', 2025, 21990.00,
   999, 210.0, 113.0, 197.0, 824, '6 velocidades', 'gasolina',
   'Superbike alemana con paquete M y control de dinamica de conduccion.',
   'https://images.unsplash.com/photo-1580310614729-ccd69652491d?auto=format&fit=crop&w=1200&q=80', 'disponible', false, 2),

  ('yamaha-mt-09', 'MT-09', 'yamaha', 'naked', 2025, 10499.00,
   890, 119.0, 93.0, 193.0, 825, '6 velocidades', 'gasolina',
   'La naked de tres cilindros que domina la ciudad con caracter agresivo.',
   'https://images.unsplash.com/photo-1558980664-10e7170b5f5d?auto=format&fit=crop&w=1200&q=80', 'disponible', true, 5),

  ('ktm-1290-super-duke-r', '1290 Super Duke R', 'ktm', 'naked', 2025, 18990.00,
   1301, 180.0, 140.0, 189.0, 835, '6 velocidades', 'gasolina',
   'La "Bestia" austriaca: el bicilindrico mas potente de su categoria.',
   'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=1200&q=80', 'disponible', true, 2),

  ('triumph-street-triple-rs', 'Street Triple RS', 'triumph', 'naked', 2025, 12995.00,
   765, 130.0, 80.0, 188.0, 826, '6 velocidades', 'gasolina',
   'Triple britanico ligero y preciso, perfecto para carretera y circuito.',
   'https://images.unsplash.com/photo-1558981359-219d6364c9c8?auto=format&fit=crop&w=1200&q=80', 'disponible', false, 4),

  ('honda-cb650r', 'CB650R', 'honda', 'naked', 2024, 8290.00,
   649, 95.0, 63.0, 202.0, 810, '6 velocidades', 'gasolina',
   'Neo Sports Cafe con cuatro cilindros suaves y acabados premium.',
   'https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?auto=format&fit=crop&w=1200&q=80', 'disponible', false, 6),

  ('bmw-r-1300-gs', 'R 1300 GS', 'bmw-motorrad', 'aventura', 2025, 20490.00,
   1300, 145.0, 149.0, 237.0, 850, '6 velocidades', 'gasolina',
   'La maxi trail de referencia: comodidad, autonomia y capacidad off-road.',
   'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=1200&q=80', 'disponible', true, 3),

  ('ktm-890-adventure-r', '890 Adventure R', 'ktm', 'aventura', 2024, 14990.00,
   889, 105.0, 100.0, 210.0, 880, '6 velocidades', 'gasolina',
   'Trail radical con suspension de largo recorrido y electronica off-road.',
   'https://images.unsplash.com/photo-1558980664-10e7170b5f5d?auto=format&fit=crop&w=1200&q=80', 'disponible', false, 2),

  ('honda-africa-twin', 'Africa Twin CRF1100L', 'honda', 'aventura', 2025, 15990.00,
   1084, 102.0, 105.0, 226.0, 850, '6 velocidades DCT', 'gasolina',
   'La adventure definitiva inspirada en el Dakar, con cambio DCT opcional.',
   'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=1200&q=80', 'proximamente', false, 0),

  ('yamaha-tracer-9-gt', 'Tracer 9 GT', 'yamaha', 'touring', 2025, 13999.00,
   890, 119.0, 93.0, 220.0, 810, '6 velocidades', 'gasolina',
   'Sport-touring de tres cilindros con maletas y suspension electronica.',
   'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80', 'disponible', false, 3),

  ('bmw-r-1250-rt', 'R 1250 RT', 'bmw-motorrad', 'touring', 2024, 22990.00,
   1254, 136.0, 143.0, 279.0, 805, '6 velocidades', 'gasolina',
   'Gran turismo alemana para devorar kilometros con maximo confort.',
   'https://images.unsplash.com/photo-1580310614729-ccd69652491d?auto=format&fit=crop&w=1200&q=80', 'disponible', false, 1),

  ('harley-road-glide', 'Road Glide', 'harley-davidson', 'touring', 2025, 28990.00,
   1868, 93.0, 158.0, 380.0, 690, '6 velocidades', 'gasolina',
   'Bagger americana con carenado fijo y motor Milwaukee-Eight 117.',
   'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=80', 'disponible', true, 1),

  ('harley-fat-boy', 'Fat Boy 114', 'harley-davidson', 'custom', 2025, 24990.00,
   1868, 94.0, 155.0, 317.0, 675, '6 velocidades', 'gasolina',
   'Icono custom con ruedas macizas y presencia imponente.',
   'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=80', 'disponible', false, 2),

  ('royal-enfield-classic-350', 'Classic 350', 'royal-enfield', 'custom', 2024, 4590.00,
   349, 20.2, 27.0, 195.0, 805, '5 velocidades', 'gasolina',
   'Estilo retro autentico con mecanica sencilla y mantenimiento economico.',
   'https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?auto=format&fit=crop&w=1200&q=80', 'disponible', false, 8),

  ('triumph-bonneville-t120', 'Bonneville T120', 'triumph', 'custom', 2025, 12995.00,
   1200, 80.0, 105.0, 236.0, 790, '6 velocidades', 'gasolina',
   'La custom britanica clasica, con motor bicilindrico de gran par.',
   'https://images.unsplash.com/photo-1558981359-219d6364c9c8?auto=format&fit=crop&w=1200&q=80', 'disponible', false, 2),

  ('zero-sr-f', 'SR/F', 'zero-motorcycles', 'electricas', 2025, 20995.00,
   NULL, 110.0, 190.0, 223.0, 787, 'Automatica', 'electrica',
   'Naked electrica con 190 Nm instantaneos y hasta 260 km de autonomia.',
   'https://images.unsplash.com/photo-1558980664-10e7170b5f5d?auto=format&fit=crop&w=1200&q=80', 'disponible', true, 1),

  ('zero-dsr-x', 'DSR/X', 'zero-motorcycles', 'electricas', 2024, 22995.00,
   NULL, 100.0, 195.0, 239.0, 830, 'Automatica', 'electrica',
   'Trail electrica con suspension de largo recorrido y carga rapida.',
   'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80', 'proximamente', false, 0)
) AS v(slug, name, brand_slug, category_slug, year, price,
       engine_cc, power_hp, torque_nm, weight_kg, seat_height_mm, transmission,
       fuel_type, description, image_url, status, featured, stock)
JOIN brands b ON b.slug = v.brand_slug
JOIN categories c ON c.slug = v.category_slug
ON CONFLICT (slug) DO NOTHING;

-- Usuario admin de prueba -----------------------------------
-- Password: Admin123!  (hash bcrypt generado con 10 rondas)
INSERT INTO users (name, email, password_hash, role) VALUES
  ('Admin Motora', 'admin@motora.com',
   '$2b$10$Sg1W0NnsIJ/AtAV0kORkneW9E6slRNkw6/dlElUMFGK.xf9AJzaXG', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Cotizaciones de ejemplo (idempotente por moto + email) ----
INSERT INTO quotes (moto_id, name, email, phone, message, status)
SELECT m.id, v.name, v.email, v.phone, v.message, v.status::quote_status
FROM (VALUES
  ('honda-cbr1000rr-r-fireblade', 'Carlos Ruiz', 'carlos.ruiz@example.com', '+34 600 111 222', 'Me interesa la Fireblade, quiero probarla.', 'pendiente'),
  ('yamaha-mt-09', 'Laura Gomez', 'laura.gomez@example.com', '+34 600 333 444', 'Precio final con matriculacion?', 'contactada'),
  ('bmw-r-1300-gs', 'Javier Martin', 'javier.martin@example.com', '+34 600 555 666', 'Busco financiacion a 36 meses.', 'pendiente')
) AS v(moto_slug, name, email, phone, message, status)
JOIN motorcycles m ON m.slug = v.moto_slug
WHERE NOT EXISTS (
  SELECT 1 FROM quotes q WHERE q.moto_id = m.id AND q.email = v.email
);
