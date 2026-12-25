CREATE TABLE departments (
  dept_id INTEGER PRIMARY KEY,
  dept_name VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE doctors (
  doctor_id INTEGER PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  dept_id INTEGER NOT NULL REFERENCES departments(dept_id)
);

CREATE TABLE on_call_shifts (
  shift_date TEXT NOT NULL,
  dept_id INTEGER NOT NULL REFERENCES departments(dept_id),
  doctor_id INTEGER NOT NULL REFERENCES doctors(doctor_id),
  is_on_call INTEGER NOT NULL CHECK (is_on_call IN (0, 1)),
  PRIMARY KEY (shift_date, dept_id, doctor_id)
);

CREATE TABLE admissions (
  admission_id INTEGER PRIMARY KEY,
  patient_name VARCHAR(100) NOT NULL,
  doctor_id INTEGER NOT NULL REFERENCES doctors(doctor_id),
  admitted_at TEXT NOT NULL,
  discharged_at TEXT,
  CHECK (discharged_at IS NULL OR discharged_at >= admitted_at)
);

INSERT INTO departments VALUES (1, 'Emergency'), (2, 'Cardiology');
INSERT INTO doctors VALUES (10, 'Dr. Alice Sen', 1), (11, 'Dr. Bob Roy', 1), (12, 'Dr. Clara Bose', 2);
INSERT INTO on_call_shifts VALUES
  ('2026-05-01', 1, 10, 1),
  ('2026-05-01', 1, 11, 1),
  ('2026-05-01', 2, 12, 1);
INSERT INTO admissions VALUES
  (1, 'Patient X', 10, '2026-04-28', '2026-04-30'),
  (2, 'Patient Y', 10, '2026-04-29', NULL),
  (3, 'Patient Z', 12, '2026-04-30', NULL);
