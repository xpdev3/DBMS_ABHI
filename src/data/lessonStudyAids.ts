export interface WorkedSqlExample {
  dataset: string;
  query: string;
  note: string;
}

export interface LessonStudyAid {
  formal: string;
  sql: WorkedSqlExample;
}

function aid(formal: string, dataset: string, query: string, note: string): LessonStudyAid {
  return { formal, sql: { dataset, query, note } };
}

/**
 * Original formal lenses and SQLite-compatible worked examples. Queries only read
 * the existing seeded datasets; they never modify learner data.
 */
export const lessonStudyAids: Record<string, LessonStudyAid> = {
  'm01-l01': aid('files(bytes) ≠ dbms(meaning + invariants + recovery)', 'atlasmart_db', `SELECT name, price\nFROM products\nWHERE price < 2000;`, 'The predicate returns the two lower-priced products with explicit, testable meanings.'),
  'm01-l02': aid('model = relationship navigation + constraint enforcement', 'library_db', `SELECT title, published_year\nFROM books\nORDER BY published_year;`, 'A relational query navigates titles without embedding a separate file format.'),
  'm01-l03': aid('external view ↔ conceptual schema ↔ internal storage', 'university_db', `SELECT dept_name, building\nFROM uni_departments;`, 'The logical department view stays stable while storage details change.'),
  'm01-l04': aid('SQL → parse → bind → optimize → execute → pages', 'atlasmart_db', `EXPLAIN QUERY PLAN\nSELECT name FROM products WHERE price < 500;`, 'The plan exposes the access strategy between SQL text and stored rows.'),
  'm01-l05': aid('DDL ∪ DML ∪ DCL ∪ TCL', 'university_db', `SELECT student_id, name\nFROM students\nORDER BY student_id;`, 'A DML read follows the client request without changing schema or privileges.'),

  'm02-l01': aid('entity × attributes → relation', 'university_db', `SELECT course_id, title, credits\nFROM courses;`, 'Each selected attribute belongs to the course entity.'),
  'm02-l02': aid('cardinality ∈ {1:1, 1:N, M:N}', 'library_db', `SELECT b.title, a.author_name\nFROM books b\nJOIN book_authors ba ON ba.isbn = b.isbn\nJOIN authors a ON a.author_id = ba.author_id;`, 'The junction relation resolves a many-to-many author relationship.'),
  'm02-l03': aid('weak entity + identifying relationship → dependent key', 'library_db', `SELECT isbn, copy_no, shelf_loc\nFROM book_copies;`, 'A copy is identified by its book and copy number.'),
  'm02-l04': aid('superclass ⊇ subclass; inheritance preserves identity', 'university_db', `SELECT dept_name, COUNT(*) AS students\nFROM students\nGROUP BY dept_name;`, 'Grouping by department exposes a specialization of the student population.'),
  'm02-l05': aid('ER model → tables + keys + relationship tables', 'university_db', `SELECT student_id, course_id, semester\nFROM enrollments;`, 'The enrollment junction table preserves the relationship and its context.'),

  'm03-l01': aid('NULL ∧ predicate ≠ TRUE', 'atlasmart_db', `SELECT full_name, city\nFROM customers\nWHERE city IS NULL;`, 'IS NULL tests missing data explicitly instead of treating it as false.'),
  'm03-l02': aid('candidate key = unique + minimal', 'atlasmart_db', `SELECT order_id, product_id\nFROM order_items;`, 'The composite key identifies one item within one order.'),
  'm03-l03': aid('foreign key(parent) ⇒ referenced row exists', 'atlasmart_db', `SELECT o.order_id, c.full_name\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id;`, 'The join follows the referential relationship from order to customer.'),
  'm03-l04': aid('relational completeness: algebra ≡ calculus', 'university_db', `SELECT dept_name FROM uni_departments\nINTERSECT\nSELECT dept_name FROM students;`, 'Set intersection expresses an equivalent relational result.'),

  'm04-l01': aid('σ, π, ∪, −, × transform relations', 'university_db', `SELECT course_id, title\nFROM courses\nWHERE credits >= 4;`, 'Selection precedes projection in this read-only algebra example.'),
  'm04-l02': aid('R ⋈θ S combines matching tuples', 'atlasmart_db', `SELECT o.order_id, c.full_name\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id;`, 'The equijoin matches orders to their customers.'),
  'm04-l03': aid('R ÷ S returns values associated with every S value', 'university_db', `SELECT student_id\nFROM enrollments\nWHERE course_id IN ('CS101', 'CS301')\nGROUP BY student_id\nHAVING COUNT(DISTINCT course_id) = 2;`, 'For the required set {CS101, CS301}, both Neha and Dev satisfy the for-every rule.'),
  'm04-l04': aid('TRC: { t | condition(t) }', 'university_db', `SELECT name\nFROM students\nWHERE dept_name = 'CS';`, 'The predicate defines the tuple calculus result directly.'),
  'm04-l05': aid('relational algebra ≡ tuple calculus ≡ SQL', 'university_db', `SELECT title\nFROM courses\nWHERE credits = 4;`, 'SQL and algebra can express the same selection and projection.'),

  'm05-l01': aid('FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY', 'university_db', `SELECT dept_name, COUNT(*) AS n\nFROM students\nGROUP BY dept_name\nHAVING COUNT(*) > 1\nORDER BY n DESC;`, 'HAVING filters groups after aggregation; SELECT shapes the final rows.'),
  'm05-l02': aid('schema + constraints = evolvable relation', 'university_db', `SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'courses';`, 'SQLite’s catalog exposes the declared table definition for inspection.'),
  'm05-l03': aid('missing value: IS NULL / COALESCE(value, fallback)', 'atlasmart_db', `SELECT full_name, COALESCE(city, 'Unknown') AS city\nFROM customers;`, 'COALESCE supplies a display fallback without changing the stored NULL.'),
  'm05-l04': aid('INNER / LEFT / RIGHT / FULL / SELF / CROSS joins', 'atlasmart_db', `SELECT p.name, oi.qty\nFROM products p\nLEFT JOIN order_items oi ON oi.product_id = p.product_id;`, 'LEFT JOIN retains products that have no order item.'),
  'm05-l05': aid('GROUP BY aggregates; UNION combines distinct results', 'atlasmart_db', `SELECT status, COUNT(*) AS n FROM orders GROUP BY status\nUNION\nSELECT 'TOTAL', COUNT(*) FROM orders;`, 'UNION combines the grouped statuses with a total row.'),
  'm05-l06': aid('EXISTS tests existence without duplicating outer rows', 'atlasmart_db', `SELECT full_name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id\n);`, 'The correlated subquery checks whether each customer has an order.'),

  'm06-l01': aid('view = named logical query; refresh cost is explicit', 'university_db', `SELECT dept_name, COUNT(*) AS students\nFROM students\nGROUP BY dept_name;`, 'This query is the logical definition a view could preserve.'),
  'm06-l02': aid('recursive CTE: anchor ∪ recursive step', 'atlasmart_db', `WITH RECURSIVE category_tree(category_id, name, parent_id, depth) AS (\n  SELECT category_id, name, parent_id, 0 FROM categories WHERE parent_id IS NULL\n  UNION ALL\n  SELECT c.category_id, c.name, c.parent_id, t.depth + 1\n  FROM categories c JOIN category_tree t ON c.parent_id = t.category_id\n)\nSELECT category_id, name, depth FROM category_tree ORDER BY depth, category_id;`, 'The recursive step walks each child category from its parent.'),
  'm06-l03': aid('window row = f(partition, ordered frame)', 'university_db', `SELECT student_id, dept_name,\n  ROW_NUMBER() OVER (PARTITION BY dept_name ORDER BY student_id) AS position\nFROM students;`, 'Partitioning keeps each department’s numbering independent.'),
  'm06-l04': aid('trigger(event) → action; procedure = named execution unit', 'university_db', `SELECT name, type FROM sqlite_master WHERE type IN ('table', 'trigger') ORDER BY type, name;`, 'The catalog lists tables and any triggers; reading it does not fire a trigger.'),
  'm06-l05': aid('semi-structured value + temporal context', 'university_db', `SELECT student_id, semester, grade_points\nFROM enrollments\nORDER BY semester, student_id;`, 'Semester context makes each enrollment value interpretable.'),

  'm07-l01': aid('anomaly ⇒ repeated fact with the wrong key', 'atlasmart_db', `SELECT o.order_id, c.customer_id, c.city\nFROM orders o JOIN customers c ON c.customer_id = o.customer_id;`, 'The join repeats customer city across order rows; storing it once in customers removes that update risk.'),
  'm07-l02': aid('attribute closure X⁺ = all attributes determined by X', 'university_db', `SELECT course_id, title, dept_name, credits\nFROM courses;`, 'course_id is a key, so it determines title, department, and credits in this relation.'),
  'm07-l03': aid('canonical cover = equivalent minimal FD set', 'atlasmart_db', `SELECT order_id, product_id, qty, unit_price\nFROM order_items;`, 'Inspect the item key and its dependent values before removing redundancy.'),
  'm07-l04': aid('1NF ∧ 2NF ∧ 3NF ∧ BCNF constrain dependencies', 'atlasmart_db', `SELECT product_id, name, price\nFROM products;`, 'Atomic product attributes provide a simple normal-form starting point.'),
  'm07-l05': aid('lossless decomposition: R₁ ⋈ R₂ = R', 'atlasmart_db', `SELECT o.order_id, c.full_name\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id;`, 'The shared customer key supports reconstruction through a join.'),
  'm07-l06': aid('3NF synthesis preserves dependencies; BCNF prioritizes key constraints', 'university_db', `SELECT dept_name, COUNT(*) AS courses\nFROM courses\nGROUP BY dept_name;`, 'Grouping exposes a dependency that a decomposition must preserve.'),
  'm07-l07': aid('4NF removes nontrivial MVDs; denormalization is a measured choice', 'library_db', `SELECT isbn, author_id\nFROM book_authors;`, 'The junction relation keeps book–author facts separate.'),

  'm08-l01': aid('I/O time ≈ seek + transfer; sequential access amortizes cost', 'atlasmart_db', `EXPLAIN QUERY PLAN\nSELECT * FROM products WHERE product_id = 101;`, 'The plan shows how a primary-key lookup can avoid a full scan.'),
  'm08-l02': aid('blocking factor = usable page bytes ÷ record bytes', 'library_db', `SELECT isbn, copy_no, shelf_loc\nFROM book_copies;`, 'Copy records show why record size affects page packing.'),
  'm08-l03': aid('slotted page = header + directory + tuples + free space', 'university_db', `SELECT * FROM students WHERE student_id = 1;`, 'A tuple lookup is the logical view of a slotted-page read.'),
  'm08-l04': aid('pin > 0 ⇒ frame cannot be evicted; dirty ⇒ write-back needed', 'university_db', `EXPLAIN QUERY PLAN\nSELECT name FROM students WHERE dept_name = 'CS';`, 'The access plan reveals the pages a buffer manager may need.'),
  'm08-l05': aid('NSM stores rows; DSM stores columns; PAX combines both', 'university_db', `SELECT dept_name, SUM(credits) AS total_credits\nFROM courses\nGROUP BY dept_name;`, 'This aggregate reads only department and credits, a column-friendly workload.'),

  'm09-l01': aid('index height ≈ log_fanout(N); fewer pages means less I/O', 'atlasmart_db', `EXPLAIN QUERY PLAN\nSELECT * FROM products WHERE sku = 'LAP-001';`, 'A unique-key lookup can use an index instead of scanning every product.'),
  'm09-l02': aid('B+ tree: balanced levels + linked leaves', 'university_db', `EXPLAIN QUERY PLAN\nSELECT * FROM students WHERE student_id = 2;`, 'The primary-key search demonstrates an indexed access path.'),
  'm09-l03': aid('insert / split / delete / merge preserve tree balance', 'university_db', `SELECT * FROM courses WHERE course_id = 'CS301';`, 'A key lookup is the read side of a B+ tree operation.'),
  'm09-l04': aid('bucket = hash(key) mod B; collisions need a strategy', 'atlasmart_db', `SELECT * FROM customers WHERE customer_id = 3;`, 'An equality lookup illustrates the hash-index access pattern.'),
  'm09-l05': aid('composite index: equality prefix → range → sort', 'university_db', `EXPLAIN QUERY PLAN\nSELECT * FROM enrollments WHERE student_id = 1 AND course_id = 'CS101';`, 'Both equality columns can guide a composite-index lookup.'),
  'm09-l06': aid('LSM = memtable + sorted runs + compaction', 'atlasmart_db', `SELECT * FROM orders WHERE status = 'PAID';`, 'A selective read shows why write-optimized structures still need read paths.'),
  'm09-l07': aid('specialized index = predicate-specific similarity or containment', 'library_db', `SELECT title FROM books WHERE published_year >= 2020;`, 'A range predicate is the starting point for choosing an index structure.'),

  'm10-l01': aid('parse → bind → logical rewrite → physical plan', 'atlasmart_db', `EXPLAIN QUERY PLAN\nSELECT p.name FROM products p JOIN categories c ON c.category_id = p.category_id;`, 'The plan exposes the physical operators chosen for a join.'),
  'm10-l02': aid('external sort = sorted runs + merge passes', 'university_db', `SELECT name FROM students ORDER BY name;`, 'ORDER BY requires a sorted result even when the input is small.'),
  'm10-l03': aid('join cost depends on rows, pages, indexes, and memory', 'atlasmart_db', `SELECT o.order_id, p.name\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.order_id\nJOIN products p ON p.product_id = oi.product_id;`, 'This multiway join lets you compare possible execution strategies.'),
  'm10-l04': aid('iterator model: next() pulls a tuple through operators', 'university_db', `SELECT s.name, c.title\nFROM students s JOIN enrollments e ON e.student_id = s.student_id\nJOIN courses c ON c.course_id = e.course_id;`, 'Each operator can pull rows from the operator below it.'),
  'm10-l05': aid('predicate pushdown: σp(R ⋈ S) = σp(R) ⋈ S when valid', 'atlasmart_db', `SELECT o.order_id FROM orders o WHERE o.status = 'PAID';`, 'Filtering the source early can reduce the rows passed to later operators.'),
  'm10-l06': aid('cost ≈ Σ(selectivity × cardinality × page cost)', 'atlasmart_db', `EXPLAIN QUERY PLAN\nSELECT * FROM orders WHERE customer_id = 1;`, 'Statistics and selectivity influence the chosen access path.'),
  'm10-l07': aid('estimated rows ≠ actual rows; measure both', 'university_db', `EXPLAIN QUERY PLAN\nSELECT * FROM enrollments WHERE grade_points IS NULL;`, 'EXPLAIN makes the plan inspectable before tuning it.'),

  'm11-l01': aid('ACID = atomicity ∧ consistency ∧ isolation ∧ durability', 'bank_db', `SELECT * FROM accounts WHERE account_id = 10;`, 'A single account read is the starting point for reasoning about a transaction.'),
  'm11-l02': aid('conflict serializability = equivalent to some serial order', 'bank_db', `SELECT account_id, cust_id FROM accounts;`, 'Inspect shared account state before constructing a schedule.'),
  'm11-l03': aid('recoverable: a reader commits after the writer of the value it read', 'bank_db', `SELECT journal_id, account_id, debit, credit FROM ledger_lines;`, 'If a transaction reads another transaction’s write, the writer must commit before that reader commits.'),
  'm11-l04': aid('anomaly = legal-looking interleaving with forbidden result', 'bank_db', `SELECT account_id, status FROM accounts;`, 'These rows provide state for a two-transaction exercise; one read-only query cannot demonstrate an isolation anomaly.'),
  'm11-l05': aid('2PL: growing phase then shrinking phase', 'bank_db', `SELECT line_id, journal_id, account_id FROM ledger_lines;`, 'Lock protocol reasoning starts with the rows a transaction touches.'),
  'm11-l06': aid('deadlock = cycle in the wait-for graph', 'bank_db', `SELECT account_id, cust_id, status FROM accounts WHERE status = 'FROZEN';`, 'A frozen resource can participate in a lock-wait scenario.'),
  'm11-l07': aid('timestamp order: TS(Tᵢ) < TS(Tⱼ) determines priority', 'bank_db', `SELECT journal_id, idempotency_key, created_at FROM journal_entries;`, 'Timestamps provide an ordering signal for concurrency protocols.'),
  'm11-l08': aid('MVCC snapshot = visible version at a point in time', 'university_db', `SELECT student_id, course_id, grade_points\nFROM enrollments\nWHERE grade_points IS NULL;`, 'NULL grade points mean in progress, not a separate tuple version; use the concurrency lab for an actual MVCC snapshot.'),

  'm12-l01': aid('buffer policy = steal/no-steal × force/no-force', 'bank_db', `SELECT * FROM journal_entries;`, 'Journal entries are the durable evidence used during recovery.'),
  'm12-l02': aid('WAL: log the change before writing the data page', 'bank_db', `SELECT journal_id, idempotency_key FROM journal_entries;`, 'Each journal record has a stable identity for replay analysis.'),
  'm12-l03': aid('checkpoint(L) makes a log prefix safe to discard', 'bank_db', `SELECT MAX(journal_id) AS latest_line FROM ledger_lines;`, 'The latest line helps locate recovery evidence.'),
  'm12-l04': aid('ARIES = analysis → redo repeated history → undo incomplete work', 'bank_db', `SELECT * FROM ledger_lines WHERE journal_id = 503;`, 'Isolate one journal’s lines to follow its redo or undo decision.'),
  'm12-l05': aid('shadow paging: install a new root while retaining the old version', 'library_db', `SELECT * FROM books;`, 'This stable read-only relation is a placeholder for copy-on-write; SQLite does not expose shadow pages.'),

  'm13-l01': aid('RBAC/RLS: role ∪ policy ⇒ permitted rows', 'social_db', `SELECT handle FROM social_users WHERE user_id = 1;`, 'Use a bound parameter in application code rather than interpolating user input into this kind of lookup.'),
  'm13-l02': aid('OLTP = many small writes; OLAP = scans and aggregates', 'university_db', `SELECT dept_name, SUM(credits) AS total_credits\nFROM courses\nGROUP BY dept_name;`, 'This aggregate is a typical analytical workload.'),
  'm13-l03': aid('document model = nested aggregate; relation = shared constraints', 'social_db', `SELECT post_id, author_id, body FROM posts;`, 'Posts can be treated as self-contained records while retaining an author key.'),
  'm13-l04': aid('vector similarity = cosine(embedding, query) or L2 distance', 'library_db', `SELECT title FROM books WHERE published_year >= 2019;`, 'A filtered catalog read provides a baseline before adding vector search.'),

  'm14-l01': aid('quorum rule: R + W > N reduces overlapping read/write sets', 'bank_db', `SELECT * FROM accounts;`, 'This single-seed account read is not a quorum simulation; use its rows as state for a distributed exercise.'),
  'm14-l02': aid('shard(key) = hash(key) mod N; hotkeys need rebalancing', 'social_db', `SELECT * FROM social_users;`, 'User keys are candidates for hash-based partitioning.'),
  'm14-l03': aid('during a partition: choose consistency or availability', 'social_db', `SELECT * FROM posts;`, 'This local post read is a consistency exercise input, not a network-partition simulation.'),
  'm14-l04': aid('2PC = prepare everywhere → commit or abort everywhere', 'bank_db', `SELECT * FROM journal_entries;`, 'Journal identity supports an idempotency exercise; this read-only query does not perform 2PC.'),
  'm14-l05': aid('cloud-native separation: compute scales independently of storage', 'university_db', `EXPLAIN QUERY PLAN SELECT * FROM courses;`, 'Plan inspection is a workload-level exercise; it does not simulate cloud compute or storage scaling.'),
  'm14-l06': aid('latency = queueing + execution + network; observe each term', 'atlasmart_db', `SELECT * FROM orders ORDER BY order_date DESC LIMIT 5;`, 'A bounded recent-order query is a useful production baseline.'),
};

export function getLessonStudyAid(lessonId: string) {
  return lessonStudyAids[lessonId];
}
