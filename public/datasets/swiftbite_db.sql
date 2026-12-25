CREATE TABLE restaurants (
  rest_id INTEGER PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  zone VARCHAR(30) NOT NULL
);

CREATE TABLE couriers (
  courier_id INTEGER PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  is_available INTEGER NOT NULL CHECK (is_available IN (0, 1))
);

CREATE TABLE delivery_orders (
  order_id INTEGER PRIMARY KEY,
  rest_id INTEGER NOT NULL REFERENCES restaurants(rest_id),
  courier_id INTEGER REFERENCES couriers(courier_id),
  status VARCHAR(20) NOT NULL CHECK (status IN ('PLACED', 'READY', 'ASSIGNED', 'DELIVERED')),
  total_inr NUMERIC(8, 2) NOT NULL CHECK (total_inr > 0),
  CHECK (status NOT IN ('ASSIGNED', 'DELIVERED') OR courier_id IS NOT NULL)
);

INSERT INTO restaurants VALUES (1, 'Spice Route', 'North'), (2, 'Dosa Express', 'South');
INSERT INTO couriers VALUES (101, 'Karan', 1), (102, 'Sonia', 1), (103, 'Manoj', 0);
INSERT INTO delivery_orders VALUES
  (5001, 1, NULL, 'READY', 450.00),
  (5002, 2, 103, 'ASSIGNED', 320.00);
