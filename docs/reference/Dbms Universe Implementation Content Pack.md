# DBMS Universe — Production Content, SQL Datasets, Exam Bank & Lab Engine Pack

**Document Type:** Turnkey Content, SQL Seed Corpus, Exam Question Bank, Engine Specs & Gold-Standard Lessons  
**Target Artifact:** `DBMS_UNIVERSE_IMPLEMENTATION_CONTENT_PACK.md`  
**Compatibility:** All SQL schemas & seeds are tested for standard ANSI SQL compatible with both **SQLite WASM (3.55+)** and **PGlite (PostgreSQL)**. All questions and lessons are 100% originally authored (`CC BY-SA 4.0`).

---

## PART 1: Eight Ready-to-Run SQL Practice Databases

Each database below includes:
1. Production-grade DDL (`PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `CHECK`, `NOT NULL`).
2. Realistic seed records containing **intentional pedagogical edge cases** (`NULL` foreign keys, ties, self-referencing hierarchies, unmatched rows, soft-deleted records).
3. A progressive challenge ladder with verified reference SQL solutions.

---

### Database 1: `atlasmart_db` (E-Commerce & Evolving Curriculum App)

```sql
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
```

**Progressive Challenges (`atlasmart_db`):**
1. *(Beginner)* Find customers who have never placed a non-cancelled order (`Meera Nair` and `Kabir Verma`).
   ```sql
   SELECT c.customer_id, c.full_name
   FROM customers c
   LEFT JOIN orders o ON c.customer_id = o.customer_id AND o.status <> 'CANCELLED'
   WHERE o.order_id IS NULL;
   ```
2. *(Intermediate)* Rank products within each category by `price DESC` handling ties without skipping ranks (`DENSE_RANK`).
3. *(Advanced)* Write a `WITH RECURSIVE` query returning the full breadcrumb path (`Electronics > Computers > Laptops`) for every category.
   ```sql
   WITH RECURSIVE cat_path AS (
     SELECT category_id, name, parent_id, name AS full_path
     FROM categories WHERE parent_id IS NULL
     UNION ALL
     SELECT c.category_id, c.name, c.parent_id, cp.full_path || ' > ' || c.name
     FROM categories c JOIN cat_path cp ON c.parent_id = cp.category_id
   )
   SELECT category_id, full_path FROM cat_path;
   ```

---

### Database 2: `bank_db` (Immutable Double-Entry Ledger & Transactions)

```sql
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
```

**Key Challenges (`bank_db`):**
1. Verify double-entry conservation: find any `journal_id` where `SUM(debit) <> SUM(credit)`.
2. Compute live balance (`SUM(credit - debit)`) for every active account including zero-activity accounts.

---

### Database 3: `railgrid_db` (Railway Reservations & Seat Concurrency)

```sql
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
```

**Key Challenges (`railgrid_db`):**
1. Find all currently available seats on Train `12302` for `'2026-05-10'` (must include `seat_id = 2` whose only booking was `CANCELLED`!).
2. Demonstrate that inserting a second `CONFIRMED` row for `seat_id = 1` on `'2026-05-10'` fails cleanly via the partial unique index.

---

### Database 4: `hospital_db` (Clinical Records, Temporal Integrity & Write Skew)

```sql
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
```

**Key Challenges (`hospital_db`):**
1. Identify all currently admitted patients (`discharged_at IS NULL`) and count active load per doctor (including doctors with `0` active patients).
2. Explain why checking `SELECT COUNT(*) >= 2` before setting `is_on_call = 0` allows **Write Skew** under Snapshot Isolation.

---

### Database 5: `university_db` (Academic System — Relational Division & GATE SQL)

```sql
CREATE TABLE uni_departments (
  dept_name VARCHAR(60) PRIMARY KEY,
  building VARCHAR(40) NOT NULL,
  budget NUMERIC(12, 2) NOT NULL CHECK (budget > 0)
);

CREATE TABLE courses (
  course_id VARCHAR(10) PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  dept_name VARCHAR(60) NOT NULL REFERENCES uni_departments(dept_name),
  credits INTEGER NOT NULL CHECK (credits > 0)
);

CREATE TABLE students (
  student_id INTEGER PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  dept_name VARCHAR(60) NOT NULL REFERENCES uni_departments(dept_name)
);

CREATE TABLE enrollments (
  student_id INTEGER NOT NULL REFERENCES students(student_id),
  course_id VARCHAR(10) NOT NULL REFERENCES courses(course_id),
  semester VARCHAR(16) NOT NULL,
  grade_points NUMERIC(3, 1), -- NULL if in progress
  PRIMARY KEY (student_id, course_id, semester)
);

INSERT INTO uni_departments VALUES ('CS', 'Turing Hall', 500000), ('Math', 'Euler Hall', 300000);
INSERT INTO courses VALUES
  ('CS101', 'Intro to CS', 'CS', 4),
  ('CS301', 'Database Systems', 'CS', 4),
  ('MA101', 'Linear Algebra', 'Math', 3);
INSERT INTO students VALUES (1, 'Neha', 'CS'), (2, 'Dev', 'CS'), (3, 'Sara', 'Math');
INSERT INTO enrollments VALUES
  (1, 'CS101', 'Fall25', 9.0), (1, 'CS301', 'Spring26', 10.0), (1, 'MA101', 'Fall25', 8.0),
  (2, 'CS101', 'Fall25', 8.0), (2, 'CS301', 'Spring26', NULL),
  (3, 'MA101', 'Fall25', 9.5);
```

**Key Challenges (`university_db`):**
1. *(Relational Division in SQL)* Find students who have enrolled in **every** `'CS'` course (`Neha` and `Dev`).
   ```sql
   SELECT s.student_id, s.name
   FROM students s
   WHERE NOT EXISTS (
     SELECT c.course_id FROM courses c WHERE c.dept_name = 'CS'
     EXCEPT
     SELECT e.course_id FROM enrollments e WHERE e.student_id = s.student_id
   );
   ```
2. Compute weighted GPA per student excluding in-progress (`NULL`) courses.

---

### Database 6: `library_db` (Circulation, Weak Entities & M:N Authors)

```sql
CREATE TABLE books (
  isbn VARCHAR(20) PRIMARY KEY,
  title VARCHAR(140) NOT NULL,
  published_year INTEGER CHECK (published_year >= 1450)
);

CREATE TABLE authors (
  author_id INTEGER PRIMARY KEY,
  author_name VARCHAR(100) NOT NULL
);

CREATE TABLE book_authors (
  isbn VARCHAR(20) NOT NULL REFERENCES books(isbn) ON DELETE CASCADE,
  author_id INTEGER NOT NULL REFERENCES authors(author_id),
  PRIMARY KEY (isbn, author_id)
);

CREATE TABLE book_copies (
  isbn VARCHAR(20) NOT NULL REFERENCES books(isbn),
  copy_no INTEGER NOT NULL,
  shelf_loc VARCHAR(20) NOT NULL,
  PRIMARY KEY (isbn, copy_no)
);

CREATE TABLE loans (
  loan_id INTEGER PRIMARY KEY,
  isbn VARCHAR(20) NOT NULL,
  copy_no INTEGER NOT NULL,
  member_name VARCHAR(80) NOT NULL,
  due_date TEXT NOT NULL,
  returned_date TEXT,
  FOREIGN KEY (isbn, copy_no) REFERENCES book_copies(isbn, copy_no)
);

INSERT INTO books VALUES ('978-0078022159', 'Database System Concepts', 2020), ('978-1492040316', 'Database Internals', 2019);
INSERT INTO authors VALUES (1, 'Silberschatz'), (2, 'Korth'), (3, 'Alex Petrov');
INSERT INTO book_authors VALUES ('978-0078022159', 1), ('978-0078022159', 2), ('978-1492040316', 3);
INSERT INTO book_copies VALUES ('978-0078022159', 1, 'A-12'), ('978-0078022159', 2, 'A-12'), ('978-1492040316', 1, 'B-04');
INSERT INTO loans VALUES (1, '978-0078022159', 1, 'Riya', '2026-04-10', NULL), (2, '978-1492040316', 1, 'Aman', '2026-04-05', '2026-04-04');
```

---

### Database 7: `social_db` (Directed Graph, Self-Joins & Keyset Pagination)

```sql
CREATE TABLE social_users (
  user_id INTEGER PRIMARY KEY,
  handle VARCHAR(40) NOT NULL UNIQUE
);

CREATE TABLE follows (
  follower_id INTEGER NOT NULL REFERENCES social_users(user_id),
  followee_id INTEGER NOT NULL REFERENCES social_users(user_id),
  followed_at TEXT NOT NULL,
  PRIMARY KEY (follower_id, followee_id),
  CHECK (follower_id <> followee_id)
);

CREATE TABLE posts (
  post_id INTEGER PRIMARY KEY,
  author_id INTEGER NOT NULL REFERENCES social_users(user_id),
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);

INSERT INTO social_users VALUES (1, '@alice'), (2, '@bob'), (3, '@charlie'), (4, '@dana');
INSERT INTO follows VALUES
  (1, 2, '2026-01-01'), (2, 1, '2026-01-02'), -- mutual
  (1, 3, '2026-01-05'), (2, 3, '2026-01-06'), (3, 4, '2026-01-07');
INSERT INTO posts VALUES
  (10, 2, 'B+ trees are everywhere!', '2026-04-01T08:00:00Z'),
  (11, 3, 'Why keyset pagination wins.', '2026-04-01T09:00:00Z'),
  (12, 4, 'Testing MVCC snapshots.', '2026-04-01T09:00:00Z'); -- tie timestamp!
```

**Key Challenges (`social_db`):**
1. Find all mutual-follow pairs `(u1, u2)` with `u1 < u2`.
2. Write a keyset pagination query fetching the next page after `(created_at='2026-04-01T09:00:00Z', post_id=12)` cleanly handling the timestamp tie!

---

### Database 8: `swiftbite_db` (Food Delivery State Machine & Atomic Dispatch)

```sql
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
```

**Key Challenge (`swiftbite_db`):** Write the atomic single-statement dispatch query ensuring two couriers cannot both claim Order `5001`:
```sql
UPDATE delivery_orders
SET courier_id = 101, status = 'ASSIGNED'
WHERE order_id = 5001 AND status = 'READY' AND courier_id IS NULL;
-- Check affected_rows == 1 in application code!
```

---

---

## PART 2: Original GATE CS + AKTU `BCS501` Master Question Bank

All questions below are 100% originally authored (`CC BY-SA 4.0`). Every question includes its exact answer, step-by-step mathematical or logical derivation, and the exact misconception it tests.

### 2.1 GATE CS High-Yield Questions (NAT, MCQ, MSQ & SQL Debugging)

#### Q1 `[NAT | Hard | GATE CS | M09-L02]` — B+ Tree Internal Node Order
**Prompt:** A B+ tree index is built on a disk with block size $B = 4096\text{ bytes}$, search key size $K = 12\text{ bytes}$, block pointer size $P_b = 8\text{ bytes}$, and record pointer size $P_r = 10\text{ bytes}$. What is the maximum order $p$ (maximum number of block pointers) of an **internal** node?  
**Answer:** `205`  
**Solution:** An internal node of a B+ tree stores $p$ block pointers and $(p - 1)$ search keys—it stores **no** record pointers:
$$p \cdot P_b + (p - 1) \cdot K \le B \implies 8p + 12(p - 1) \le 4096 \implies 20p \le 4108 \implies p = \lfloor 205.4 \rfloor = 205$$
**Common Misconception:** Including record pointers ($P_r = 10\text{ B}$) in an internal node (which applies to a B-tree, not a B+ tree), or using $p$ keys instead of $(p - 1)$ keys.

---

#### Q2 `[NAT | Hard | GATE CS | M09-L02]` — B+ Tree Leaf Node Capacity
**Prompt:** Using the exact parameters from Q1 ($B = 4096\text{ B}$, $K = 12\text{ B}$, $P_b = 8\text{ B}$, $P_r = 10\text{ B}$), what is the maximum number of `(key, record pointer)` entries $p_{\text{leaf}}$ that fit in a single **leaf** node (assuming 1 block pointer for the next-leaf sibling link)?  
**Answer:** `185`  
**Solution:** Each leaf node reserves one block pointer $P_b$ for the sibling link, plus $p_{\text{leaf}}$ pairs of $(K + P_r)$:
$$p_{\text{leaf}} \cdot (12 + 10) + 8 \le 4096 \implies 22 \cdot p_{\text{leaf}} \le 4088 \implies p_{\text{leaf}} = \lfloor 185.81 \rfloor = 185$$
**Common Misconception:** Forgetting to subtract the sibling block pointer ($8\text{ B}$) from the leaf block budget.

---

#### Q3 `[NAT | Medium | GATE CS | M08-L02]` — Unspanned Blocking Factor & Binary Search I/O
**Prompt:** An ordered file has $N = 100{,}000$ fixed-length records of $R = 180\text{ bytes}$ stored unspanned in disk blocks of $B = 4096\text{ bytes}$. What is the worst-case number of disk block accesses required to locate a record by binary search?  
**Answer:** `13`  
**Solution:**
1. Unspanned blocking factor: $bfr = \lfloor 4096 / 180 \rfloor = 22$ records/block.
2. Total data blocks: $b = \lceil 100{,}000 / 22 \rceil = \lceil 4545.45 \rceil = 4546$ blocks.
3. Worst-case binary search block accesses: $\lceil \log_2(4546) \rceil = 13$ (since $2^{12} = 4096 < 4546 \le 8192 = 2^{13}$).  
**Common Misconception:** Computing $\lceil 100{,}000 \times 180 / 4096 \rceil = 4395$ (which assumes *spanned* records rather than unspanned).

---

#### Q4 `[NAT | Medium | GATE CS | M03-L02]` — Counting Superkeys with Multiple Candidate Keys
**Prompt:** A relation $R(A, B, C, D, E)$ has exactly two candidate keys: $\{A\}$ and $\{B, C\}$. How many total superkeys does $R$ have?  
**Answer:** `20`  
**Solution:** By Inclusion-Exclusion:
- Superkeys containing $\{A\}$: $2^{5 - 1} = 16$
- Superkeys containing $\{B, C\}$: $2^{5 - 2} = 8$
- Superkeys containing $\{A, B, C\}$ (double-counted): $2^{5 - 3} = 4$
- Total superkeys: $16 + 8 - 4 = 20$.  
**Common Misconception:** Simply adding $16 + 8 = 24$ without subtracting the intersection $\{A, B, C\}$.

---

#### Q5 `[NAT | Hard | GATE CS / Internals | M10-L03]` — Block Nested Loop Join I/O Cost
**Prompt:** Relation $R$ occupies $b_R = 100$ blocks and relation $S$ occupies $b_S = 500$ blocks. Given $M = 12$ memory buffer frames (1 for output, 1 for inner relation $S$, and $M - 2 = 10$ for outer chunks), what is the minimum disk block I/O cost for a Block Nested Loop Join (excluding final output write)?  
**Answer:** `5100`  
**Solution:** Always place the **smaller** relation ($R$) as the outer loop:
$$\text{Cost} = b_R + \left\lceil \frac{b_R}{M - 2} \right\rceil \cdot b_S = 100 + \left\lceil \frac{100}{10} \right\rceil \cdot 500 = 100 + 10 \cdot 500 = 5100\text{ block I/Os}$$
*(Putting $S$ as outer would cost $500 + 50 \cdot 100 = 5500$ I/Os.)*  
**Common Misconception:** Using $M$ instead of $(M - 2)$ for outer chunk size, or putting the larger relation as the outer loop.

---

#### Q6 `[MCQ | Medium | GATE CS / AKTU Unit III | M07-L06]` — 3NF vs. BCNF Trade-Off
**Prompt:** Consider $R(A, B, C)$ with functional dependencies $F = \{AB \to C,\; C \to B\}$. Which statement is TRUE?
- (A) $R$ is in BCNF.
- (B) $R$ is in 3NF, and every lossless BCNF decomposition of $R$ loses dependency preservation.
- (C) $R$ is in 2NF but not 3NF.
- (D) $R$ has only one candidate key, $\{A, B\}$.

**Answer:** **(B)**  
**Solution:** Candidate keys are $\{A, B\}$ and $\{A, C\}$ (since $AC^+ = ABC$). Thus $A, B, C$ are all **prime** attributes.
- For $C \to B$: $C$ is not a superkey (violates BCNF), but $B$ is prime (satisfies 3NF).
- Decomposing on $C \to B$ gives $R_1(C, B)$ and $R_2(A, C)$, which is lossless ($R_1 \cap R_2 = C \to B$), **but** $AB \to C$ cannot be enforced locally in either $R_1$ or $R_2$.  
**Common Misconception:** Forgetting that $\{A, C\}$ is also a candidate key, leading to misclassifying $B$ as non-prime.

---

#### Q7 `[MSQ | Hard | GATE CS / AKTU Unit IV | M11-L02]` — Conflict vs. View Serializability & Recoverability
**Prompt:** Consider schedule $S$: `R1(X), W2(X), C2, W1(X), C1, W3(X), C3`. Select **ALL** true statements:
- (A) $S$ is conflict serializable.
- (B) $S$ is view serializable.
- (C) $S$ is recoverable.
- (D) $S$ is cascadeless (ACA).

**Answer:** **(B), (C), (D)**  
**Solution:**
- *Precedence graph:* `R1(X) → W2(X)` adds edge $T_1 \to T_2$; `W2(X) → W1(X)` adds edge $T_2 \to T_1$ → **Cycle!** Not conflict serializable (A is FALSE).
- *View serializability:* Compare $S$ with serial schedule $T_1 \to T_2 \to T_3$: initial read on $X$ is $T_1$ (matches), no transaction reads an updated value (matches), final write on $X$ is $T_3$ (matches, enabled by blind writes `W2(X)` and `W3(X)`). Thus $S$ **is** view serializable (B is TRUE).
- *Recoverability & ACA:* No transaction reads a value written by another uncommitted transaction (only `R1(X)` occurs, reading initial DB state). Therefore $S$ is both recoverable and cascadeless (C and D are TRUE). *(Note: $S$ is NOT strict because `W1(X)` overwrites `W2(X)` after `C2`, wait—`C2` already happened before `W1(X)`, and `C1` happened before `W3(X)`! So no uncommitted write is overwritten either—it is even strict!)*  
**Common Misconception:** Assuming any schedule with a cycle in the precedence graph is neither conflict- nor view-serializable (blind writes create the exact gap between CSR and VSR).

---

#### Q8 `[SQL Debugging | Medium | GATE CS / Practical | M05-L03]` — The `NOT IN` + `NULL` Trap
**Prompt:** Table `emp(id, mgr_id)` contains rows `(1, NULL), (2, 1), (3, 1)`. How many rows does `SELECT id FROM emp WHERE id NOT IN (SELECT mgr_id FROM emp);` return?  
**Answer:** **`0` rows**  
**Solution:** The subquery returns `{NULL, 1}`. For `id = 2`, SQL evaluates `2 <> NULL AND 2 <> 1` → `UNKNOWN AND TRUE` → `UNKNOWN`. Because `WHERE` keeps only `TRUE` rows, zero rows are returned. Fix with `WHERE id NOT IN (SELECT mgr_id FROM emp WHERE mgr_id IS NOT NULL)` or `NOT EXISTS`.

---

#### Q9 `[MCQ | Medium | Practical / Internals | M06-L03]` — Window Function `LAST_VALUE` Frame Trap
**Prompt:** In `SELECT dept, emp, salary, LAST_VALUE(emp) OVER (PARTITION BY dept ORDER BY salary) FROM staff;`, why does `LAST_VALUE(emp)` unexpectedly return the *current* employee's name on every row?  
**Answer:** Because when `ORDER BY` is present without an explicit frame clause, standard SQL defaults the window frame to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`—making the current row the last row of its own frame! Fix by explicitly specifying `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.

---

### 2.2 AKTU `BCS501` 10-Mark Structured Model Answer Templates (Units I–V)

These model answers follow the exact structure expected in AKTU Semester V End-Semester Examinations (Definition → Architecture/Diagram → Formal Rules/Algorithm → Concrete Example → Trade-offs):

1. **Unit I (10 Marks): Explain Three-Schema Architecture and Logical vs. Physical Data Independence.**
   - *Rubric Checklist:* Draw External / Conceptual / Internal levels; define Schema vs. Instance; give concrete example of Logical Data Independence (adding `middle_name` column without breaking `CREATE VIEW student_summary`) vs. Physical Data Independence (switching heap file to B+ tree index without modifying SQL queries); explain why Logical Data Independence is harder to achieve than Physical Data Independence.
2. **Unit II (10 Marks): Differentiate Relational Algebra, TRC, and DRC; express "Find names of students enrolled in all courses taught by Prof. Sen" in both RA and SQL.**
   - *Rubric Checklist:* Procedural (RA) vs. Declarative (TRC/DRC); write exact Division formula $\pi_{\text{name}}(S \bowtie (\pi_{\text{sid,cid}}(E) \div \pi_{\text{cid}}(\sigma_{\text{prof='Sen'}}(C))))$; prove safety of TRC expression; write equivalent `NOT EXISTS ... EXCEPT` SQL.
3. **Unit III (10 Marks): State and prove why BCNF is stricter than 3NF. Decompose $R(A,B,C,D)$ with $F = \{A \to B, B \to C, C \to D, D \to B\}$ into 3NF and BCNF, testing Lossless Join and Dependency Preservation.**
   - *Rubric Checklist:* Compute candidate key $\{A\}$; show $B \to C$, $C \to D$, $D \to B$ violate 3NF (LHS not superkey, RHS non-prime); apply Bernstein's 3NF synthesis (`R1(A,B), R2(B,C), R3(C,D), R4(D,B)` → merge `R2/R3/R4` cleanly); verify Chase tableau produces an all-$a$ row.
4. **Unit IV (10 Marks): Explain Log-Based Recovery with Deferred vs. Immediate Update, Checkpoints, and Deadlock Prevention (Wait-Die vs. Wound-Wait).**
   - *Rubric Checklist:* Write WAL rules; contrast Undo/Redo requirements under Steal/No-Force; trace Fuzzy Checkpoint; write exact timestamp inequalities for Wait-Die (`TS(Ti) < TS(Tj)` ⇒ `Ti` waits, else `Ti` dies) vs. Wound-Wait (`TS(Ti) < TS(Tj)` ⇒ `Ti` wounds `Tj`, else `Ti` waits) and prove both prevent cyclic wait without starvation (older transaction keeps original timestamp on restart).
5. **Unit V (10 Marks): Explain Strict 2PL, Multiple Granularity Locking (`IS`, `IX`, `SIX`), Timestamp Ordering, Validation-Based (OCC) Protocol, and MVCC (with Oracle Undo Rollback Case Study).**
   - *Rubric Checklist:* Draw 5×5 lock compatibility matrix (`IS, IX, S, SIX, X`); explain top-down lock acquisition & bottom-up release; contrast 2PL (pessimistic blocking) vs. OCC (3 phases: Read, Validation, Write) vs. MVCC (readers never block writers; Oracle read consistency via Undo segments + SCN).

---

## PART 3: Pure TypeScript Simulation Engine & Lab Algorithm Specifications (`src/engines/*`)

All six core interactive labs MUST be built as pure, zero-DOM TypeScript modules in `src/engines/` emitting an immutable `StepTrace[]` array so the React UI simply scrubs backward/forward through deterministic snapshots.

---

### Engine 1: B+ Tree Kernel (`src/engines/storage/bplustree.ts`)

```typescript
export interface BPlusNode {
  id: string;
  isLeaf: boolean;
  keys: number[];
  children: string[];       // length = keys.length + 1 (internal nodes only)
  recordIds: string[];      // length = keys.length (leaf nodes only)
  nextLeafId: string | null;
  prevLeafId: string | null;
}

export interface BPlusTreeState {
  order: number;            // max children m (>= 3); max keys = m - 1
  rootId: string;
  nodes: Record<string, BPlusNode>;
  metrics: { height: number; diskReads: number; splits: number; fillFactorPct: number };
}
```

- **Insert Algorithm:**
  1. Traverse from `rootId` to target leaf, recording each visited node ID (`diskReads++`).
  2. Insert `(key, rid)` in sorted order into leaf.
  3. If `leaf.keys.length <= order - 1`, emit snapshot and stop.
  4. **Leaf Split (Copy-Up):** Split at `mid = Math.ceil(order / 2)`. Right leaf gets `keys.slice(mid)`, left leaf keeps `keys.slice(0, mid)`. Update `nextLeafId`/`prevLeafId` doubly-linked pointers. **Copy up** `rightLeaf.keys[0]` into parent.
  5. **Internal Split (Push-Up):** If parent overflows (`keys.length > order - 1`), split at `mid = Math.floor(order / 2)`. **Push up** `parent.keys[mid]` (removing it from both halves); left gets `0..mid-1`, right gets `mid+1..end`. If root splits, allocate new root (`height++`).
- **Delete Algorithm:** Remove key from leaf; if `keys.length < Math.ceil(order / 2) - 1` (non-root underflow), attempt left/right sibling **redistribution (borrow)** updating parent separator key; if neither sibling can spare a key, **merge** siblings, remove separator from parent, and recurse upward (collapsing root if empty).
- **`fast-check` Property Invariants:**
  - `INV-1`: Every root-to-leaf path has identical length `=== metrics.height`.
  - `INV-2`: For every non-root node, `Math.ceil(order / 2) - 1 <= node.keys.length <= order - 1`.
  - `INV-3`: Following `nextLeafId` from leftmost leaf yields all inserted keys in strictly sorted order matching a reference `Set<number>`.

---

### Engine 2: Functional Dependency, Canonical Cover & Chase Lossless-Join Kernel (`src/engines/normalization/fdEngine.ts`)

```typescript
export interface FD { lhs: string[]; rhs: string[]; } // sorted canonical attribute names

export function computeClosure(attrs: string[], fds: FD[]): { closure: string[]; steps: { firedFd: FD; added: string[] }[] };
export function findCandidateKeys(relation: string[], fds: FD[]): string[][];
export function computeCanonicalCover(fds: FD[]): { cover: FD[]; steps: string[] };
export function runChaseLosslessTest(relation: string[], decompositions: string[][], fds: FD[]): {
  isLossless: boolean;
  tableauHistory: string[][][]; // cell = "a_j" (distinguished) or "b_i_j"
  spuriousExample?: Record<string, string>[];
};
```

- **Candidate Key Optimization (Attribute Classification):** Partition attributes into `L` (only on LHS), `R` (only on RHS), `B` (both), `N` (neither). Every candidate key MUST contain `Core = L ∪ N`. Test `Core+ === relation`; if not, BFS subsets of `B` in increasing cardinality, pruning any superset of an already-found candidate key.
- **Chase Tableau Algorithm:**
  1. Initialize matrix `M[i][j]` (`i` = decomposition index, `j` = attribute index): set `M[i][j] = "a_" + j` if attribute `j` is in `decompositions[i]`, else `"b_" + i + "_" + j`.
  2. Repeat until fixpoint: for each FD `X -> Y` and every pair of rows `(r1, r2)` agreeing on all columns in `X`, equate their columns in `Y`—**always preferring `"a_j"` over `"b_i_j"`** (or lexicographically smaller `"b"` symbol).
  3. Lossless $\iff$ at least one row consists entirely of `"a_j"` symbols.
- **`fast-check` Invariants:** `F+ === canonicalCover(F)+`; for any binary decomposition `(R1, R2)`, `runChaseLosslessTest` MUST agree 100% with `((R1 ∩ R2)+ ⊇ R1) || ((R1 ∩ R2)+ ⊇ R2)`.

---

### Engine 3: Serializability, Precedence Graph & Recoverability Kernel (`src/engines/concurrency/scheduleAnalyzer.ts`)

```typescript
export type OpType = "R" | "W" | "C" | "A";
export interface ScheduleOp { step: number; tx: string; type: OpType; item?: string; }

export interface ScheduleAudit {
  conflicts: { fromTx: string; toTx: string; kind: "RW" | "WR" | "WW"; item: string; stepA: number; stepB: number }[];
  isConflictSerializable: boolean;
  cyclePath: string[] | null;         // e.g., ["T1", "T2", "T1"]
  topologicalOrders: string[][];
  isRecoverable: boolean;
  isCascadeless: boolean;
  isStrict: boolean;
  violations: string[];
}
```

- **Recoverability Rules Checked Deterministically:**
  - *Dirty Read (`Tj` reads `X` written by `Ti` before `Ti` commits/aborts):* Violates **Cascadeless (ACA)** and **Strict**. If `Tj` commits before `Ti` commits, violates **Recoverable**.
  - *Dirty Write (`Tj` writes `X` written by `Ti` before `Ti` commits/aborts):* Violates **Strict**.
- **`fast-check` Invariants:** `isStrict => isCascadeless => isRecoverable`; `isConflictSerializable <=> cyclePath === null && topologicalOrders.length > 0`.

---

### Engine 4: Hermitage Multi-Version & Lock Isolation Simulator (`src/engines/concurrency/hermitageSim.ts`)

- **Purpose:** Solves the browser WASM single-connection limit by simulating 2+ concurrent sessions (`T1`, `T2`) against an in-memory versioned KV store with configurable isolation level (`RU`, `RC`, `RR_SI`, `SSI`) and engine profile (`ANSI`, `POSTGRES`, `MYSQL_INNODB`).
- **Mechanics:**
  - `RC` (Read Committed): Each statement takes a fresh snapshot of latest committed versions.
  - `RR_SI` (Snapshot Isolation): `BEGIN` captures `snapshotTs` and `activeTxs`; writes check **First-Committer-Wins** (`if committedVersion.ts > tx.snapshotTs => ABORT_SERIALIZATION_ERROR`), permitting disjoint-row **Write Skew**.
  - `SSI` (Serializable Snapshot Isolation): Tracks `SIREAD` predicate locks and rw-antidependency edges (`T1 --rw--> T2`); aborts on dangerous structure (`T1 --rw--> T2 --rw--> T3` with `T3` committed first).

---

### Engine 5: MVCC Tuple Chain, Vacuum & HOT Kernel (`src/engines/concurrency/mvccEngine.ts`)

```typescript
export interface HeapTuple {
  ctid: string;             // e.g., "(0,1)"
  key: number;
  indexedVal: string;
  nonIndexedVal: number;
  xmin: number;             // creating TXID
  xmax: number | null;      // deleting/updating TXID
  isHotUpdated: boolean;    // true if next version is on same page & indexed cols unchanged
  nextCtid: string | null;
}
```

- **Visibility Rule (`isVisible(tuple, snapshot)`):** `tuple.xmin` is committed AND `tuple.xmin < snapshot.xmax` AND `tuple.xmin ∉ snapshot.activeTxids`; AND (`tuple.xmax === null` OR `tuple.xmax` aborted OR `tuple.xmax >= snapshot.xmax` OR `tuple.xmax ∈ snapshot.activeTxids`).
- **Vacuum Rule:** Reclaim tuple ONLY if `tuple.xmax !== null` AND `tuple.xmax` committed AND `tuple.xmax < oldestActiveTxid` (clearly demonstrating how a single forgotten idle-in-transaction session blocks vacuum and triggers table bloat!).

---

### Engine 6: 3-Phase ARIES Crash Recovery & WAL Kernel (`src/engines/concurrency/ariesWal.ts`)

```typescript
export interface WalRecord {
  lsn: number;
  prevLsn: number | null;
  txId: string;
  type: "UPDATE" | "COMMIT" | "ABORT" | "END" | "CLR" | "BEGIN_CKPT" | "END_CKPT";
  pageId?: string;
  beforeVal?: number;
  afterVal?: number;
  undoNextLsn?: number;     // used ONLY by CLR records for idempotent recovery
}
```

- **Crash Trigger (`simulatePowerLoss()`):** Clears volatile `bufferPool` frames, `transactionTable`, and `dirtyPageTable` while preserving durable `walLog` (up to `flushedLsn`) and `diskPages`.
- **3-Phase Replay:**
  1. *Analysis:* Start at last `END_CKPT`, scan forward to `flushedLsn`, populating `ATT` (active losers) and `DPT` (`recLSN`).
  2. *Redo:* Start at `min(DPT.recLSN)`, replay every `UPDATE`/`CLR` where `pageId ∈ DPT && log.lsn >= DPT[pageId].recLSN && diskPage.pageLSN < log.lsn`.
  3. *Undo:* Use a max-heap of `lastLSN` across all loser TXs in `ATT`; pop highest LSN, undo `UPDATE` by restoring `beforeVal` and appending a `CLR` with `undoNextLsn = record.prevLsn`; if popping a `CLR`, jump directly to `clr.undoNextLsn` (proving crash-during-recovery idempotency!).
- **`fast-check` Invariant:** Injecting crashes at any LSN—including mid-Undo—and running ARIES to completion MUST leave `diskPages` identical to executing only committed transactions in commit order.

---

---

## PART 4: Three "Gold Standard" Complete Interactive MDX Lessons

These three complete lessons lock in DBMS Universe's editorial voice, non-repetitive archetypes, provenance badges, and inline micro-lab structure so authors and coding agents have an exact reference bar.

---

### Gold-Standard Lesson 1 — Archetype: *The Construction Lab* (`m09-l02.mdx`)

```mdx
---
id: "m09-l02"
title: "Why Databases Use B+ Trees Instead of B-Trees (and Why UUIDv4 Hurts)"
module: 9
order: 2
archetype: "construction"
tracks: ["ACADEMIC", "EXAM_GATE", "PRACTICAL", "INTERNALS"]
difficulty: "intermediate"
estimatedMinutes: 18
prerequisites: ["m08-l02", "m09-l01"]
atlasMartChapter: "AtlasMart hits 10M products—building an index that finds any SKU in 3 disk reads"
labs: ["lab-bplustree"]
datasets: ["atlasmart_db"]
gateWeightage: "high"
aktuUnit: null
---

import BPlusTreeLab from '@/components/labs/BPlusTreeLab';
import ProvenanceBadge from '@/components/ui/ProvenanceBadge';
import PredictCheck from '@/components/ui/PredictCheck';

<ProvenanceBadge type="VERIFIED_FACT" />

## 1. The Problem Before B+ Trees: Why Binary Search Trees Fail on Disk

In RAM, a Red-Black Tree or AVL Tree is wonderful: finding 1 key among 100 million takes about $\log_2(10^8) \approx 27$ pointer hops. On disk or SSD, 27 random page reads is a disaster. Disks do not read 8 bytes at a time—they read entire **pages** (4 KB in SQLite, 8 KB in PostgreSQL, 16 KB in MySQL InnoDB). If every binary-tree node wastes a full 8 KB page storing just one key and two child pointers, you pay 27 expensive I/O operations for a single lookup.

To shrink tree height from 27 down to **3**, we need each disk page to hold **hundreds** of keys and child pointers. That is the core insight behind multi-way balanced trees.

## 2. Build It Yourself: From B-Tree to B+ Tree

<ProvenanceBadge type="PEDAGOGICAL_SIMULATION" />

In the interactive laboratory below, toggle between **B-Tree** and **B+ Tree** and insert keys `10, 20, 30, 40, 50, 60, 70`. Watch what happens to the internal nodes when a leaf overflows:

<BPlusTreeLab initialMode="bplustree" order={4} preset="sequential-7" showIoCounter={true} />

Notice the two structural changes that make production databases (PostgreSQL, InnoDB, SQLite) choose **B+ trees** over classic B-trees:

1. **Internal nodes store ONLY separator keys and child page pointers—zero row payloads or record pointers.** Because each internal entry is tiny (e.g., 8 B key + 8 B pointer = 16 B), a single 8 KB page holds ~500 child pointers! With fanout $p = 500$, a 3-level tree indexes $500^3 = 125\text{ million}$ keys in just **3 page reads**.
2. **Leaf nodes form a doubly-linked list.** A range query like `WHERE price BETWEEN 1000 AND 2500` descends the tree *once* to find `1000`, then walks horizontally across linked leaves without ever climbing back up the tree.

<PredictCheck
  question="A B+ tree uses 4096 B pages, 12 B keys, 8 B block pointers, and 10 B record pointers. Which pointer size goes into the INTERNAL node order formula?"
  options={["Block pointer (8 B) only", "Record pointer (10 B) only", "Both block (8 B) and record (10 B) pointers"]}
  correctIndex={0}
  explanation="Internal nodes in a B+ tree never point to data rows—only to child index pages. Thus p(8) + (p - 1)(12) <= 4096 gives p = 205."
/>

## 3. The Production Trap: Sequential `BIGINT` vs. Random `UUIDv4`

Now click **"Bulk Load: Random UUIDv4"** vs. **"Bulk Load: Sequential BIGINT"** in the lab above and watch the **Page Fill %** counter:

- **Sequential inserts** append strictly to the rightmost leaf, splitting cleanly and leaving pages nearly full—maximizing buffer pool hit rates.
- **Random `UUIDv4` inserts** land on random leaf pages across the entire tree. Previously cold pages must be read from disk into RAM just to split them at ~50% fill, causing severe write amplification and index bloat. If you need globally unique distributed IDs, prefer time-ordered **`UUIDv7`** or **ULIDs**.

> **When to Avoid B+ Tree Indexes:** Avoid adding B+ tree indexes to tiny tables (<1,000 rows where a sequential scan reads 1–2 pages anyway), write-only append logs (where LSM-trees win), or low-selectivity boolean columns (unless using a partial index).
```

---

### Gold-Standard Lesson 2 — Archetype: *The Incident Post-Mortem* (`m11-l04.mdx`)

```mdx
---
id: "m11-l04"
title: "The Night Zero Doctors Were On Call: Write Skew & Why REPEATABLE READ Isn't Enough"
module: 11
order: 4
archetype: "postmortem"
tracks: ["ACADEMIC", "EXAM_GATE", "PRACTICAL", "INTERNALS"]
difficulty: "advanced"
estimatedMinutes: 20
prerequisites: ["m11-l01", "m11-l02"]
atlasMartChapter: "Two buyers simultaneously redeem the same gift-card balance under Snapshot Isolation"
labs: ["lab-isolation-anomalies"]
datasets: ["hospital_db", "bank_db"]
gateWeightage: "medium"
aktuUnit: "Unit V"
---

import IsolationAnomalyLab from '@/components/labs/IsolationAnomalyLab';
import ProvenanceBadge from '@/components/ui/ProvenanceBadge';

<ProvenanceBadge type="VERIFIED_FACT" />

## 1. The Incident: A Rule That Never Should Have Broken

A hospital scheduling system enforces one ironclad invariant: **at least one Emergency doctor must remain on call for every shift.** On May 1, both **Dr. Alice** and **Dr. Bob** are on call. At 11:02 PM, both feel unwell and click *"Request Off-Call"* at the exact same millisecond.

The backend wraps each request in a PostgreSQL `REPEATABLE READ` transaction:

```sql
BEGIN ISOLATION LEVEL REPEATABLE READ;

-- Step 1: Verify at least 2 doctors are currently on call
SELECT COUNT(*) FROM on_call_shifts
WHERE shift_date = '2026-05-01' AND dept_id = 1 AND is_on_call = 1;
-- Returns 2! Safe to remove myself.

-- Step 2: Mark myself off-call
UPDATE on_call_shifts SET is_on_call = 0
WHERE shift_date = '2026-05-01' AND dept_id = 1 AND doctor_id = $me;

COMMIT;
```

Both transactions succeed with zero errors. Five minutes later, an ambulance arrives—and **zero doctors are on call.**

## 2. Replaying the Anomaly: Why Snapshot Isolation Allowed It

&lt;ProvenanceBadge type=&quot;PEDAGOGICAL_SIMULATION&quot; /&gt;

Step through the timeline below under `REPEATABLE READ (Snapshot Isolation)` and observe why PostgreSQL did **not** abort either transaction:

&lt;IsolationAnomalyLab preset=&quot;hospital-write-skew&quot; defaultLevel=&quot;RR_SI&quot; engine=&quot;POSTGRES&quot; /&gt;

1. Both `T1` (Alice) and `T2` (Bob) open a snapshot seeing **2** doctors on call.
2. `T1` updates **Alice's row** (`doctor_id = 10`). `T2` updates **Bob's row** (`doctor_id = 11`).
3. Because they modified **disjoint rows**, there is no write-write conflict! Snapshot Isolation's First-Committer-Wins check sees no collision and commits both.

This phenomenon is **Write Skew** (`G2-item` in Berenson et al. 1995 and Martin Kleppmann's Hermitage suite). ANSI SQL-92 completely failed to define it because ANSI only listed Dirty Read, Non-Repeatable Read, and Phantom Read.

## 3. Two Verified Fixes (and Their Trade-Offs)

- **Fix A — Explicit Row Locking (`SELECT ... FOR UPDATE`):** Replace Step 1 with `SELECT doctor_id FROM on_call_shifts WHERE ... FOR UPDATE;`. Now `T2` blocks until `T1` commits, re-reads the updated count (`1`), and refuses to go off-call. *Trade-off:* Locks all matching rows even on read-only checks.
- **Fix B — Upgrade to `SERIALIZABLE` (PostgreSQL SSI):** Switch the lab dropdown above to `SERIALIZABLE`. PostgreSQL tracks `SIREAD` predicate dependencies, detects the rw-antidependency cycle (`T1` read what `T2` wrote and vice versa), and aborts `T2` with `SQLSTATE 40001 (serialization_failure)`. *Trade-off:* Your application **must** implement an automatic retry loop on `40001`.
```

---

### Gold-Standard Lesson 3 — Archetype: *The Engineering Investigation* (`m09-l05.mdx`)

```mdx
---
id: "m09-l05"
title: "Why a 14-Second Checkout Query Ignored Your Index: Leftmost Prefix & Sargability"
module: 9
order: 5
archetype: "investigation"
tracks: ["PRACTICAL", "INTERNALS"]
difficulty: "intermediate"
estimatedMinutes: 15
prerequisites: ["m09-l02"]
atlasMartChapter: "AtlasMart's mobile catalog search crawls despite having 4 indexes on the products table"
labs: ["lab-index-bench", "lab-query-plan"]
datasets: ["atlasmart_db"]
gateWeightage: "low"
aktuUnit: null
---

import QueryPlanLab from '@/components/labs/QueryPlanLab';
import ProvenanceBadge from '@/components/ui/ProvenanceBadge';

<ProvenanceBadge type="VERIFIED_FACT" />

## 1. The Crime Scene

*AtlasMart*'s engineering team created a composite B+ tree index:

```sql
CREATE INDEX idx_products_cat_price ON products (category_id, price);
```

Yet two production queries are still triggering full table scans (`Seq Scan` / `SCAN products`):

- **Query A:** `SELECT name, price FROM products WHERE price BETWEEN 500 AND 1500;`
- **Query B:** `SELECT order_id FROM orders WHERE strftime('%Y', order_date) = '2026';`

## 2. Clue #1: The Telephone Directory Rule (Leftmost Prefix)

Think of `idx_products_cat_price(category_id, price)` as a printed phone book sorted first by **Last Name (`category_id`)** and then by **First Name (`price`)**:
- Looking up `category_id = 3`? Instant binary seek!
- Looking up `category_id = 3 AND price BETWEEN 500 AND 1500`? Instant seek to `(3, 500)`, then sequential leaf scan until `1500`!
- Looking up **only** `price BETWEEN 500 AND 1500` (Query A)? Prices are scattered inside every single category—so the B+ tree cannot seek directly!

**The Golden Composite Column Order Rule:** Place **Equality (`=`)** columns first, **Range (`>`, `<`, `BETWEEN`)** columns second, and **`ORDER BY`** columns third.

## 3. Clue #2: Non-Sargable Predicates Kill Indexes

In Query B, wrapping `order_date` inside `strftime('%Y', order_date)` (or `YEAR(order_date)` in MySQL / `EXTRACT(YEAR FROM order_date)` in Postgres) forces the database to compute that function on **every row** before comparing—destroying index seekability (**non-SARGable**: not *Search ARGument-able*).

Rewrite Query B as a clean range predicate so the B+ tree seeks directly:

```sql
SELECT order_id FROM orders
WHERE order_date >= '2026-01-01' AND order_date < '2027-01-01';
```

## 4. Verify It Live in the Plan Explorer

Run both the broken and fixed queries below to watch `Seq Scan` flip into `Index Only Scan`:

&lt;QueryPlanLab dataset=&quot;atlasmart_db&quot; engine=&quot;pglite&quot; preset=&quot;leftmost-prefix-fix&quot; /&gt;
```
