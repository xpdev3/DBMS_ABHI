CREATE TABLE categories (
  category_id INTEGER PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  parent_id INTEGER REFERENCES categories(category_id)
);

CREATE TABLE sellers (
  seller_id INTEGER PRIMARY KEY,
  store_name VARCHAR(100) NOT NULL,
  city VARCHAR(60) NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))
);

CREATE TABLE products (
  product_id INTEGER PRIMARY KEY,
  sku VARCHAR(32) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  category_id INTEGER NOT NULL REFERENCES categories(category_id),
  seller_id INTEGER NOT NULL REFERENCES sellers(seller_id),
  price NUMERIC(10, 2) NOT NULL CHECK (price > 0),
  stock_qty INTEGER NOT NULL CHECK (stock_qty >= 0)
);

CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  city VARCHAR(60),
  created_at TEXT NOT NULL
);

CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(customer_id),
  order_date TEXT NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('PENDING', 'PAID', 'SHIPPED', 'CANCELLED'))
);

CREATE TABLE order_items (
  order_id INTEGER NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(product_id),
  qty INTEGER NOT NULL CHECK (qty > 0),
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price > 0),
  PRIMARY KEY (order_id, product_id)
);

-- Seed Data (includes multi-level category tree, NULL city, unsold product, cancelled order)
INSERT INTO categories VALUES
  (1, 'Electronics', NULL),
  (2, 'Computers', 1),
  (3, 'Laptops', 2),
  (4, 'Books', NULL),
  (5, 'Databases', 4);

INSERT INTO sellers VALUES
  (1, 'TechVault', 'Bengaluru', 1),
  (2, 'PageTurner', 'Delhi', 1),
  (3, 'OldShop', 'Mumbai', 0);

INSERT INTO products VALUES
  (101, 'LAP-001', 'ProBook 14', 3, 1, 85000.00, 12),
  (102, 'LAP-002', 'UltraLite Air', 3, 1, 85000.00, 0),
  (103, 'BK-101', 'Database Internals Guide', 5, 2, 1200.00, 45),
  (104, 'BK-102', 'SQL Mastery Workbook', 5, 2, 800.00, 30),
  (105, 'ACC-009', 'USB-C Hub', 2, 1, 2500.00, 20);

INSERT INTO customers VALUES
  (1, 'Aarav Sharma', 'aarav@example.com', 'Delhi', '2026-01-10'),
  (2, 'Diya Patel', 'diya@example.com', 'Bengaluru', '2026-02-14'),
  (3, 'Kabir Verma', 'kabir@example.com', NULL, '2026-03-01'),
  (4, 'Meera Nair', 'meera@example.com', 'Kochi', '2026-03-15');

INSERT INTO orders VALUES
  (1001, 1, '2026-04-01', 'PAID'),
  (1002, 1, '2026-04-03', 'SHIPPED'),
  (1003, 2, '2026-04-04', 'PAID'),
  (1004, 3, '2026-04-05', 'CANCELLED');

INSERT INTO order_items VALUES
  (1001, 101, 1, 82000.00),
  (1001, 105, 2, 2500.00),
  (1002, 103, 1, 1200.00),
  (1003, 101, 1, 85000.00),
  (1004, 104, 3, 800.00);
