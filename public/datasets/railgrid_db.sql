CREATE TABLE stations (
  station_code VARCHAR(10) PRIMARY KEY,
  station_name VARCHAR(80) NOT NULL
);

CREATE TABLE trains (
  train_no INTEGER PRIMARY KEY,
  train_name VARCHAR(100) NOT NULL
);

CREATE TABLE seats (
  seat_id INTEGER PRIMARY KEY,
  train_no INTEGER NOT NULL REFERENCES trains(train_no),
  coach VARCHAR(10) NOT NULL,
  seat_no INTEGER NOT NULL,
  berth_type VARCHAR(10) NOT NULL CHECK (berth_type IN ('LOWER', 'MIDDLE', 'UPPER', 'SIDE')),
  UNIQUE (train_no, coach, seat_no)
);

CREATE TABLE bookings (
  pnr VARCHAR(16) PRIMARY KEY,
  train_no INTEGER NOT NULL REFERENCES trains(train_no),
  journey_date TEXT NOT NULL,
  seat_id INTEGER REFERENCES seats(seat_id), -- NULL when WAITLISTED
  passenger_name VARCHAR(100) NOT NULL,
  status VARCHAR(15) NOT NULL CHECK (status IN ('CONFIRMED', 'WAITLISTED', 'CANCELLED')),
  booked_at TEXT NOT NULL
);

-- Critical invariant: prevent double-booking a confirmed seat on the same date
CREATE UNIQUE INDEX idx_unique_confirmed_seat
  ON bookings(train_no, journey_date, seat_id)
  WHERE status = 'CONFIRMED' AND seat_id IS NOT NULL;

INSERT INTO stations VALUES ('NDLS', 'New Delhi'), ('CNB', 'Kanpur Central'), ('HWH', 'Howrah Jn');
INSERT INTO trains VALUES (12302, 'Howrah Rajdhani');
INSERT INTO seats VALUES
  (1, 12302, 'B1', 1, 'LOWER'), (2, 12302, 'B1', 2, 'MIDDLE'), (3, 12302, 'B1', 3, 'UPPER');
INSERT INTO bookings VALUES
  ('PNR9001', 12302, '2026-05-10', 1, 'Sneha Gupta', 'CONFIRMED', '2026-04-01T10:00:00Z'),
  ('PNR9002', 12302, '2026-05-10', 2, 'Arjun Rao', 'CANCELLED', '2026-04-01T10:05:00Z'),
  ('PNR9003', 12302, '2026-05-10', NULL, 'Priya Das', 'WAITLISTED', '2026-04-01T10:10:00Z');
