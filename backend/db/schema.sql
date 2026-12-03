-- ============================================================
-- Motora - Esquema de base de datos (PostgreSQL / Neon)
-- Ejecutar una sola vez: npm run db:init
-- ============================================================

-- Extensions -------------------------------------------------
-- gen_random_uuid() es nativo en PostgreSQL 13+ (Neon lo incluye),
-- asi que no hace falta habilitar pgcrypto.

-- Enums ------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE moto_status AS ENUM ('disponible', 'reservada', 'vendida', 'proximamente');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE quote_status AS ENUM ('pendiente', 'contactada', 'cerrada', 'cancelada');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('usuario', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Usuarios ---------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          user_role NOT NULL DEFAULT 'usuario',
  phone         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Marcas -----------------------------------------------------
CREATE TABLE IF NOT EXISTS brands (
  id         SERIAL PRIMARY KEY,
  name       TEXT NOT NULL UNIQUE,
  slug       TEXT NOT NULL UNIQUE,
  country    TEXT,
  logo_url   TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Categorias (familias de moto) ------------------------------
CREATE TABLE IF NOT EXISTS categories (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE,
  slug        TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Motos / catalogo -------------------------------------------
CREATE TABLE IF NOT EXISTS motorcycles (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug           TEXT NOT NULL UNIQUE,
  name           TEXT NOT NULL,
  brand_id       INTEGER NOT NULL REFERENCES brands(id) ON DELETE RESTRICT,
  category_id    INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  year           SMALLINT NOT NULL CHECK (year BETWEEN 1950 AND 2100),
  price          NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
  -- Ficha tecnica
  engine_cc      INTEGER CHECK (engine_cc > 0),
  power_hp       NUMERIC(6, 1) CHECK (power_hp >= 0),
  torque_nm      NUMERIC(6, 1) CHECK (torque_nm >= 0),
  weight_kg      NUMERIC(6, 1) CHECK (weight_kg > 0),
  seat_height_mm INTEGER CHECK (seat_height_mm > 0),
  transmission   TEXT,
  fuel_type      TEXT NOT NULL DEFAULT 'gasolina',
  -- Contenido
  description    TEXT,
  image_url      TEXT,
  gallery_urls   TEXT[] NOT NULL DEFAULT '{}',
  status         moto_status NOT NULL DEFAULT 'disponible',
  featured       BOOLEAN NOT NULL DEFAULT false,
  stock          INTEGER NOT NULL DEFAULT 1 CHECK (stock >= 0),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Favoritos (un usuario guarda motos) ------------------------
CREATE TABLE IF NOT EXISTS favorites (
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  moto_id     UUID NOT NULL REFERENCES motorcycles(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, moto_id)
);

-- Cotizaciones / solicitudes de compra -----------------------
CREATE TABLE IF NOT EXISTS quotes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  moto_id       UUID REFERENCES motorcycles(id) ON DELETE SET NULL,
  user_id       UUID REFERENCES users(id) ON DELETE SET NULL,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL,
  phone         TEXT,
  message       TEXT,
  status        quote_status NOT NULL DEFAULT 'pendiente',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Mensajes de contacto ---------------------------------------
CREATE TABLE IF NOT EXISTS contact_messages (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  subject    TEXT,
  message    TEXT NOT NULL,
  is_read    BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indices ----------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_motorcycles_brand    ON motorcycles(brand_id);
CREATE INDEX IF NOT EXISTS idx_motorcycles_category ON motorcycles(category_id);
CREATE INDEX IF NOT EXISTS idx_motorcycles_status   ON motorcycles(status);
CREATE INDEX IF NOT EXISTS idx_motorcycles_price    ON motorcycles(price);
CREATE INDEX IF NOT EXISTS idx_motorcycles_year     ON motorcycles(year);
CREATE INDEX IF NOT EXISTS idx_motorcycles_slug     ON motorcycles(slug);
CREATE INDEX IF NOT EXISTS idx_favorites_moto       ON favorites(moto_id);
CREATE INDEX IF NOT EXISTS idx_quotes_status        ON quotes(status);
CREATE INDEX IF NOT EXISTS idx_quotes_email         ON quotes(email);
CREATE INDEX IF NOT EXISTS idx_contact_created      ON contact_messages(created_at DESC);

-- Trigger para updated_at automatico --------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated ON users;
CREATE TRIGGER trg_users_updated BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_motorcycles_updated ON motorcycles;
CREATE TRIGGER trg_motorcycles_updated BEFORE UPDATE ON motorcycles
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_quotes_updated ON quotes;
CREATE TRIGGER trg_quotes_updated BEFORE UPDATE ON quotes
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
