export interface ProjectVerification {
  query: string;
  assertion: string;
}

export interface Project {
  slug: string;
  number: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Capstone';
  description: string;
  concepts: string[];
  milestones: string[];
  dataset?: string;
  starterQuery?: string;
  verification?: ProjectVerification[];
}

export const projects: Project[] = [
  { slug: 'library-management', number: 'P01', title: 'Library Management Database', level: 'Beginner', description: 'Design a library schema that distinguishes books from physical copies and supports overdue reports.', concepts: ['ER mapping', 'Primary and foreign keys', 'Views', 'Basic SQL'], milestones: ['Draw the ER diagram', 'Create tables and constraints', 'Build an overdue report', 'Prevent borrowing more than five active books'], dataset: 'library_db', starterQuery: `SELECT l.member_name, b.title, l.due_date
FROM loans l
JOIN books b ON b.isbn = l.isbn
WHERE l.returned_date IS NULL
ORDER BY l.due_date;`,
    verification: [
      {
        query: `SELECT l.member_name, b.title, l.due_date
FROM loans l
JOIN books b ON b.isbn = l.isbn
WHERE l.returned_date IS NULL
ORDER BY l.due_date, l.loan_id;`,
        assertion: 'Returns 1 active loan: Riya — Database System Concepts, due 2026-04-10.',
      },
      {
        query: `SELECT bc.isbn, bc.copy_no, bc.shelf_loc
FROM book_copies bc
LEFT JOIN loans l ON l.isbn = bc.isbn
  AND l.copy_no = bc.copy_no
  AND l.returned_date IS NULL
WHERE l.loan_id IS NULL
ORDER BY bc.isbn, bc.copy_no;`,
        assertion: 'Returns 2 copies without an active loan: Database System Concepts copy 2 (A-12), then Database Internals copy 1 (B-04).',
      },
    ] },
  { slug: 'student-information', number: 'P02', title: 'Student Information System', level: 'Beginner', description: 'Model students, courses, prerequisites, and enrollments with reliable transcript queries.', concepts: ['Composite keys', 'Recursive CTEs', 'Aggregation', 'GPA calculation'], milestones: ['Create the schema and grade lookup', 'Add recursive prerequisites', 'Build a transcript query', 'Handle retakes and NULL grades'], dataset: 'university_db', starterQuery: `SELECT s.name, c.title, e.semester, e.grade_points
FROM students s
JOIN enrollments e ON e.student_id = s.student_id
JOIN courses c ON c.course_id = e.course_id
ORDER BY s.name, e.semester;` },
  { slug: 'atlasmart-core', number: 'P03', title: 'AtlasMart Core Database', level: 'Intermediate', description: 'Normalize an e-commerce schema while preserving historical prices and useful analytics.', concepts: ['3NF and BCNF', 'Price history', 'Window functions', 'Auditing'], milestones: ['Normalize a flat CSV', 'Freeze unit prices on orders', 'Build rolling revenue', 'Rank products by category'], dataset: 'atlasmart_db', starterQuery: `SELECT o.order_id, o.order_date, SUM(oi.qty * oi.unit_price) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.order_id
WHERE o.status <> 'CANCELLED'
GROUP BY o.order_id, o.order_date
ORDER BY revenue DESC;` },
  { slug: 'hospital-management', number: 'P04', title: 'Hospital Management System', level: 'Intermediate', description: 'Build temporal clinical records with audit trails and role-aware access policies.', concepts: ['Temporal constraints', 'Triggers', 'Row-level security', 'Roles'], milestones: ['Model departments and admissions', 'Add non-overlapping shifts', 'Create an audit log', 'Test unauthorized access'], dataset: 'hospital_db', starterQuery: `SELECT d.full_name, COUNT(a.admission_id) AS active_admissions
FROM doctors d
LEFT JOIN admissions a ON a.doctor_id = d.doctor_id AND a.discharged_at IS NULL
GROUP BY d.doctor_id, d.full_name
ORDER BY active_admissions DESC, d.full_name;` },
  { slug: 'railway-reservations', number: 'P05', title: 'Railway Reservation System', level: 'Intermediate', description: 'Prevent double-booking with seat invariants, transactional holds, and a waitlist.', concepts: ['Concurrency', 'Unique invariants', 'TTL holds', 'Waitlist promotion'], milestones: ['Model train segments', 'Add atomic seat holds', 'Build cancellation cleanup', 'Promote waitlisted passengers'], dataset: 'railgrid_db', starterQuery: `SELECT t.train_name, b.journey_date, COUNT(*) AS confirmed_bookings
FROM bookings b
JOIN trains t ON t.train_no = b.train_no
WHERE b.status = 'CONFIRMED'
GROUP BY t.train_name, b.journey_date
ORDER BY confirmed_bookings DESC, t.train_name;` },
  { slug: 'double-entry-banking', number: 'P06', title: 'Double-Entry Banking System', level: 'Advanced', description: 'Create an append-only ledger with conservation checks and idempotent transfers.', concepts: ['ACID', 'Ledger invariants', 'Isolation', 'Idempotency'], milestones: ['Design the ledger', 'Enforce balanced entries', 'Add idempotency keys', 'Test simultaneous transfers'], dataset: 'bank_db', starterQuery: `SELECT j.journal_id, SUM(l.debit) AS debits, SUM(l.credit) AS credits
FROM journal_entries j
JOIN ledger_lines l ON l.journal_id = j.journal_id
GROUP BY j.journal_id
HAVING SUM(l.debit) <> SUM(l.credit);` },
  { slug: 'social-network', number: 'P07', title: 'Social Network Database', level: 'Advanced', description: 'Model a social graph and compare cursor pagination with expensive offset scans.', concepts: ['Graph modeling', 'Keyset pagination', 'Fan-out', 'Hotkeys'], milestones: ['Create the graph schema', 'Build a feed query', 'Add cursor pagination', 'Benchmark a hotkey'], dataset: 'social_db', starterQuery: `SELECT follower.handle, COUNT(*) AS following
FROM follows f
JOIN social_users follower ON follower.user_id = f.follower_id
GROUP BY follower.handle
ORDER BY following DESC, follower.handle;` },
  { slug: 'performance-investigation', number: 'P08', title: 'Database Performance Investigation', level: 'Advanced', description: 'Diagnose slow production-style queries and verify improvements with execution plans.', concepts: ['EXPLAIN', 'Composite indexes', 'Sargability', 'Vacuum'], milestones: ['Capture baseline plans', 'Diagnose eight bottlenecks', 'Add targeted indexes', 'Measure the improvement'], dataset: 'atlasmart_db', starterQuery: `SELECT p.name, SUM(oi.qty) AS units_sold
FROM products p
JOIN order_items oi ON oi.product_id = p.product_id
JOIN orders o ON o.order_id = oi.order_id
WHERE o.status <> 'CANCELLED'
GROUP BY p.product_id, p.name
ORDER BY units_sold DESC, p.name;` },
  { slug: 'distributed-simulation', number: 'P09', title: 'Distributed Database Simulation', level: 'Advanced', description: 'Build a small fault-injection harness for consistent hashing, quorums, and leader election.', concepts: ['Consistent hashing', 'Quorums', 'Vector clocks', 'Raft'], milestones: ['Build a hash ring', 'Implement quorum operations', 'Inject a partition', 'Verify recovery'], dataset: undefined },
  { slug: 'mini-database-engine', number: 'P10', title: 'Capstone: Build a Mini Database Engine', level: 'Capstone', description: 'Implement the moving parts of a database: pages, buffers, indexes, WAL, and a small query interface.', concepts: ['Slotted pages', 'Buffer pools', 'B+ trees', 'Write-ahead logging'], milestones: ['Build a page manager', 'Add an LRU buffer pool', 'Implement persistent indexing', 'Recover from a crash', 'Execute a small SQL subset'] },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
