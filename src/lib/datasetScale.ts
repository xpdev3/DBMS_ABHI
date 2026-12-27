export type DatasetScale = 'teaching' | '1k' | '10k';

export const datasetScaleLabels: Record<DatasetScale, string> = {
  teaching: 'Authored teaching seed',
  '1k': 'Generated · 1,000 rows/table',
  '10k': 'Generated · 10,000 rows/table',
};

export function scaleRowCount(scale: DatasetScale): number {
  return scale === '1k' ? 1000 : scale === '10k' ? 10000 : 0;
}

function insert(table: string, columns: string[], count: number, select: string): string {
  return `INSERT INTO ${table} (${columns.join(', ')}) WITH RECURSIVE seq(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM seq WHERE x < ${count}) SELECT ${select} FROM seq;`;
}

const text = (expression: string) => `CAST(${expression} AS TEXT)`;

/** Append deterministic, foreign-key-ordered rows without changing the authored seed. */
export function scaleDatasetSeed(slug: string, seed: string, scale: DatasetScale): string {
  const rows = scaleRowCount(scale);
  if (!rows) return seed;
  const n = String(rows);
  const statements: string[] = [];
  if (slug === 'atlasmart_db') {
    statements.push(
      insert('products', ['product_id', 'sku', 'name', 'category_id', 'seller_id', 'price', 'stock_qty'], rows, `10000 + x, 'SCALE-' || ${text('x')}, 'Scale product ' || ${text('x')}, (x % 5) + 1, (x % 3) + 1, (x % 9000) + 100, x % 50`),
      insert('customers', ['customer_id', 'full_name', 'email', 'city', 'created_at'], rows, `10000 + x, 'Scale customer ' || ${text('x')}, 'scale' || ${text('x')} || '@example.com', CASE WHEN x % 7 = 0 THEN NULL ELSE 'Scale City ' || ${text('x % 20')} END, '2026-05-01'`),
      insert('orders', ['order_id', 'customer_id', 'order_date', 'status'], rows, `20000 + x, 10000 + ((x - 1) % ${n}) + 1, '2026-05-02', CASE WHEN x % 9 = 0 THEN 'CANCELLED' WHEN x % 3 = 0 THEN 'SHIPPED' ELSE 'PAID' END`),
      insert('order_items', ['order_id', 'product_id', 'qty', 'unit_price'], rows, `20000 + x, 10000 + x, (x % 4) + 1, (x % 5000) + 1.25`),
    );
  } else if (slug === 'bank_db') {
    statements.push(
      insert('bank_customers', ['cust_id', 'full_name', 'kyc_verified'], rows, `1000 + x, 'Scale customer ' || ${text('x')}, CASE WHEN x % 5 = 0 THEN 0 ELSE 1 END`),
      insert('accounts', ['account_id', 'cust_id', 'account_type', 'currency', 'status'], rows, `1000 + x, 1000 + x, CASE WHEN x % 3 = 0 THEN 'LOAN' WHEN x % 2 = 0 THEN 'CHECKING' ELSE 'SAVINGS' END, 'INR', CASE WHEN x % 11 = 0 THEN 'FROZEN' ELSE 'ACTIVE' END`),
      insert('journal_entries', ['journal_id', 'idempotency_key', 'description', 'created_at'], rows, `1000 + x, 'scale-idem-' || ${text('x')}, 'Scale journal ' || ${text('x')}, '2026-05-01T09:00:00Z'`),
      insert('ledger_lines', ['line_id', 'journal_id', 'account_id', 'debit', 'credit'], rows * 2, `1000 + x, 1000 + CAST((x - 1) / 2 AS INTEGER) + 1, CASE WHEN x % 2 = 1 THEN 1000 + CAST((x - 1) / 2 AS INTEGER) + 1 ELSE 99 END, CASE WHEN x % 2 = 1 THEN (x % 1000) + 1 ELSE 0 END, CASE WHEN x % 2 = 0 THEN (x % 1000) + 1 ELSE 0 END`),
    );
  } else if (slug === 'railgrid_db') {
    statements.push(
      insert('trains', ['train_no', 'train_name'], rows, `20000 + x, 'Scale train ' || ${text('x')}`),
      insert('seats', ['seat_id', 'train_no', 'coach', 'seat_no', 'berth_type'], rows, `100000 + x, 20000 + x, 'B', x, CASE WHEN x % 4 = 0 THEN 'SIDE' WHEN x % 3 = 0 THEN 'UPPER' WHEN x % 2 = 0 THEN 'MIDDLE' ELSE 'LOWER' END`),
      insert('bookings', ['pnr', 'train_no', 'journey_date', 'seat_id', 'passenger_name', 'status', 'booked_at'], rows, `'SCALE-' || ${text('x')}, 20000 + x, '2026-06-15', 100000 + x, 'Scale passenger ' || ${text('x')}, CASE WHEN x % 10 = 0 THEN 'CANCELLED' ELSE 'CONFIRMED' END, '2026-05-01T10:00:00Z'`),
    );
  } else if (slug === 'hospital_db') {
    statements.push(
      insert('doctors', ['doctor_id', 'full_name', 'dept_id'], rows, `100 + x, 'Dr. Scale ' || ${text('x')}, (x % 2) + 1`),
      insert('on_call_shifts', ['shift_date', 'dept_id', 'doctor_id', 'is_on_call'], rows, `'2026-06-01', (x % 2) + 1, 100 + x, 1`),
      insert('admissions', ['admission_id', 'patient_name', 'doctor_id', 'admitted_at', 'discharged_at'], rows, `200 + x, 'Scale patient ' || ${text('x')}, 100 + ((x - 1) % ${n}) + 1, '2026-06-01', CASE WHEN x % 4 = 0 THEN NULL ELSE '2026-06-03' END`),
    );
  } else if (slug === 'university_db') {
    statements.push(
      insert('courses', ['course_id', 'title', 'dept_name', 'credits'], rows, `'C' || ${text('x')}, 'Scale course ' || ${text('x')}, CASE WHEN x % 2 = 0 THEN 'Math' ELSE 'CS' END, CASE WHEN x % 2 = 0 THEN 3 ELSE 4 END`),
      insert('students', ['student_id', 'name', 'dept_name'], rows, `1000 + x, 'Scale student ' || ${text('x')}, CASE WHEN x % 2 = 0 THEN 'Math' ELSE 'CS' END`),
      insert('enrollments', ['student_id', 'course_id', 'semester', 'grade_points'], rows, `1000 + x, 'C' || ${text('x')}, 'Scale26', CASE WHEN x % 5 = 0 THEN NULL ELSE (x % 10) + 0.5 END`),
    );
  } else if (slug === 'library_db') {
    statements.push(
      insert('books', ['isbn', 'title', 'published_year'], rows, `'SCALE-' || ${text('x')}, 'Scale book ' || ${text('x')}, 2000 + (x % 25)`),
      insert('authors', ['author_id', 'author_name'], rows, `1000 + x, 'Scale author ' || ${text('x')}`),
      insert('book_authors', ['isbn', 'author_id'], rows, `'SCALE-' || ${text('x')}, 1000 + x`),
      insert('book_copies', ['isbn', 'copy_no', 'shelf_loc'], rows, `'SCALE-' || ${text('x')}, 1, 'S-' || ${text('x % 50')}`),
      insert('loans', ['loan_id', 'isbn', 'copy_no', 'member_name', 'due_date', 'returned_date'], rows, `10000 + x, 'SCALE-' || ${text('x')}, 1, 'Scale member ' || ${text('x')}, '2026-07-01', CASE WHEN x % 3 = 0 THEN NULL ELSE '2026-06-30' END`),
    );
  } else if (slug === 'social_db') {
    statements.push(
      insert('social_users', ['user_id', 'handle'], rows, `1000 + x, '@scale' || ${text('x')}`),
      insert('follows', ['follower_id', 'followee_id', 'followed_at'], rows, `1000 + x, CASE WHEN x = ${n} THEN 1 ELSE 1000 + x + 1 END, '2026-05-01'`),
      insert('posts', ['post_id', 'author_id', 'body', 'created_at'], rows, `2000 + x, 1000 + ((x - 1) % ${n}) + 1, 'Scale post ' || ${text('x')}, '2026-05-01T09:00:00Z'`),
    );
  } else if (slug === 'swiftbite_db') {
    statements.push(
      insert('restaurants', ['rest_id', 'name', 'zone'], rows, `1000 + x, 'Scale restaurant ' || ${text('x')}, CASE WHEN x % 2 = 0 THEN 'South' ELSE 'North' END`),
      insert('couriers', ['courier_id', 'name', 'is_available'], rows, `2000 + x, 'Scale courier ' || ${text('x')}, CASE WHEN x % 5 = 0 THEN 0 ELSE 1 END`),
      insert('delivery_orders', ['order_id', 'rest_id', 'courier_id', 'status', 'total_inr'], rows, `3000 + x, 1000 + ((x - 1) % ${n}) + 1, 2000 + ((x - 1) % ${n}) + 1, CASE WHEN x % 4 = 0 THEN 'PLACED' WHEN x % 4 = 1 THEN 'READY' ELSE 'DELIVERED' END, (x % 900) + 50.00`),
    );
  }
  return `${seed.trimEnd()}\n\n-- Deterministic ${datasetScaleLabels[scale]} expansion for ${slug}.\n${statements.join('\n')}`;
}
