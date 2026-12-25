CREATE TABLE bank_customers (
  cust_id INTEGER PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  kyc_verified INTEGER NOT NULL CHECK (kyc_verified IN (0, 1))
);

CREATE TABLE accounts (
  account_id INTEGER PRIMARY KEY,
  cust_id INTEGER NOT NULL REFERENCES bank_customers(cust_id),
  account_type VARCHAR(20) NOT NULL CHECK (account_type IN ('SAVINGS', 'CHECKING', 'LOAN')),
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  status VARCHAR(15) NOT NULL CHECK (status IN ('ACTIVE', 'FROZEN', 'CLOSED'))
);

CREATE TABLE journal_entries (
  journal_id INTEGER PRIMARY KEY,
  idempotency_key VARCHAR(64) NOT NULL UNIQUE,
  description VARCHAR(160) NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE ledger_lines (
  line_id INTEGER PRIMARY KEY,
  journal_id INTEGER NOT NULL REFERENCES journal_entries(journal_id),
  account_id INTEGER NOT NULL REFERENCES accounts(account_id),
  debit NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (debit >= 0),
  credit NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (credit >= 0),
  CHECK ((debit > 0 AND credit = 0) OR (credit > 0 AND debit = 0))
);

INSERT INTO bank_customers VALUES (1, 'Rohan Mehta', 1), (2, 'Ananya Iyer', 1), (3, 'Vikram Singh', 0);
INSERT INTO accounts VALUES
  (10, 1, 'SAVINGS', 'INR', 'ACTIVE'),
  (11, 2, 'SAVINGS', 'INR', 'ACTIVE'),
  (12, 3, 'CHECKING', 'INR', 'FROZEN'),
  (99, 1, 'CHECKING', 'INR', 'ACTIVE'); -- Bank vault / funding source

INSERT INTO journal_entries VALUES
  (501, 'idem-init-001', 'Initial deposit Rohan', '2026-04-01T09:00:00Z'),
  (502, 'idem-init-002', 'Initial deposit Ananya', '2026-04-01T09:05:00Z'),
  (503, 'idem-xfer-003', 'Transfer Rohan to Ananya', '2026-04-02T11:30:00Z');

INSERT INTO ledger_lines VALUES
  (1, 501, 99, 50000.00, 0), (2, 501, 10, 0, 50000.00),
  (3, 502, 99, 20000.00, 0), (4, 502, 11, 0, 20000.00),
  (5, 503, 10, 7500.00, 0),  (6, 503, 11, 0, 7500.00);
