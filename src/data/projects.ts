export interface Project {
  slug: string;
  number: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Capstone';
  description: string;
  concepts: string[];
  milestones: string[];
  dataset?: string;
}

export const projects: Project[] = [
  { slug: 'library-management', number: 'P01', title: 'Library Management Database', level: 'Beginner', description: 'Design a library schema that distinguishes books from physical copies and supports overdue reports.', concepts: ['ER mapping', 'Primary and foreign keys', 'Views', 'Basic SQL'], milestones: ['Draw the ER diagram', 'Create tables and constraints', 'Build an overdue report', 'Prevent borrowing more than five active books'], dataset: 'library_db' },
  { slug: 'student-information', number: 'P02', title: 'Student Information System', level: 'Beginner', description: 'Model students, courses, prerequisites, and enrollments with reliable transcript queries.', concepts: ['Composite keys', 'Recursive CTEs', 'Aggregation', 'GPA calculation'], milestones: ['Create the schema and grade lookup', 'Add recursive prerequisites', 'Build a transcript query', 'Handle retakes and NULL grades'], dataset: 'university_db' },
  { slug: 'atlasmart-core', number: 'P03', title: 'AtlasMart Core Database', level: 'Intermediate', description: 'Normalize an e-commerce schema while preserving historical prices and useful analytics.', concepts: ['3NF and BCNF', 'Price history', 'Window functions', 'Auditing'], milestones: ['Normalize a flat CSV', 'Freeze unit prices on orders', 'Build rolling revenue', 'Rank products by category'], dataset: 'atlasmart_db' },
  { slug: 'hospital-management', number: 'P04', title: 'Hospital Management System', level: 'Intermediate', description: 'Build temporal clinical records with audit trails and role-aware access policies.', concepts: ['Temporal constraints', 'Triggers', 'Row-level security', 'Roles'], milestones: ['Model departments and admissions', 'Add non-overlapping shifts', 'Create an audit log', 'Test unauthorized access'], dataset: 'hospital_db' },
  { slug: 'railway-reservations', number: 'P05', title: 'Railway Reservation System', level: 'Intermediate', description: 'Prevent double-booking with seat invariants, transactional holds, and a waitlist.', concepts: ['Concurrency', 'Unique invariants', 'TTL holds', 'Waitlist promotion'], milestones: ['Model train segments', 'Add atomic seat holds', 'Build cancellation cleanup', 'Promote waitlisted passengers'], dataset: 'railgrid_db' },
  { slug: 'double-entry-banking', number: 'P06', title: 'Double-Entry Banking System', level: 'Advanced', description: 'Create an append-only ledger with conservation checks and idempotent transfers.', concepts: ['ACID', 'Ledger invariants', 'Isolation', 'Idempotency'], milestones: ['Design the ledger', 'Enforce balanced entries', 'Add idempotency keys', 'Test simultaneous transfers'], dataset: 'bank_db' },
  { slug: 'social-network', number: 'P07', title: 'Social Network Database', level: 'Advanced', description: 'Model a social graph and compare cursor pagination with expensive offset scans.', concepts: ['Graph modeling', 'Keyset pagination', 'Fan-out', 'Hotkeys'], milestones: ['Create the graph schema', 'Build a feed query', 'Add cursor pagination', 'Benchmark a hotkey'], dataset: 'social_db' },
  { slug: 'performance-investigation', number: 'P08', title: 'Database Performance Investigation', level: 'Advanced', description: 'Diagnose slow production-style queries and verify improvements with execution plans.', concepts: ['EXPLAIN', 'Composite indexes', 'Sargability', 'Vacuum'], milestones: ['Capture baseline plans', 'Diagnose eight bottlenecks', 'Add targeted indexes', 'Measure the improvement'], dataset: 'atlasmart_db' },
  { slug: 'distributed-simulation', number: 'P09', title: 'Distributed Database Simulation', level: 'Advanced', description: 'Build a small fault-injection harness for consistent hashing, quorums, and leader election.', concepts: ['Consistent hashing', 'Quorums', 'Vector clocks', 'Raft'], milestones: ['Build a hash ring', 'Implement quorum operations', 'Inject a partition', 'Verify recovery'], dataset: undefined },
  { slug: 'mini-database-engine', number: 'P10', title: 'Capstone: Build a Mini Database Engine', level: 'Capstone', description: 'Implement the moving parts of a database: pages, buffers, indexes, WAL, and a small query interface.', concepts: ['Slotted pages', 'Buffer pools', 'B+ trees', 'Write-ahead logging'], milestones: ['Build a page manager', 'Add an LRU buffer pool', 'Implement persistent indexing', 'Recover from a crash', 'Execute a small SQL subset'] },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
