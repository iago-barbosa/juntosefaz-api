-- Criar o tipo Material
CREATE TYPE material AS ENUM ('PLA', 'PETG', 'Resina');

-- Criar o tipo status de orders
CREATE TYPE order_status AS ENUM ('pending', 'paid', 'canceled');

-- Criar o tipo gateway de pagamentos
CREATE TYPE payment_gateway AS ENUM ('juntosefaz', 'mock');

-- Criar o tipo status de pagamentos
CREATE TYPE payment_status AS ENUM ('pending', 'succeeded', 'failed', 'expired');

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name text NOT NULL,
  description TEXT,
  price_cents INTEGER NOT NULL CHECK (price_cents > 0),
  image_url TEXT,
  material material NOT NULL,
  color TEXT,
  active BOOLEAN DEFAULT TRUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) NOT NULL,
  shipping_cents INTEGER NOT NULL CHECK (shipping_cents >= 0),
  address TEXT NOT NULL,
  zip_code TEXT NOT NULL,
  total_cents INTEGER NOT NULL CHECK (total_cents > 0),
  status order_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS payments (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES orders(id) NOT NULL,
  gateway payment_gateway NOT NULL,
  external_id TEXT NOT NULL UNIQUE,
  pix_copy_paste TEXT NOT NULL,
  pix_expires_at TIMESTAMPTZ NOT NULL,
  status payment_status NOT NULL DEFAULT 'pending',
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_cents INTEGER NOT NULL
);