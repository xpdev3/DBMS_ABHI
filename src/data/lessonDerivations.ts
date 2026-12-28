import type { LessonMath } from './lessonTypes';

const d = (title: string, expression: string, steps: string[]): LessonMath => ({ title, expression, steps });

/**
 * Concrete, read-only derivations paired with the formal lens and SQL example
 * for each authored lesson. Numbers are teaching scenarios, not benchmarks.
 */
export const lessonDerivations: Record<string, LessonMath> = {
  'm01-l01': d('Three copies, one update', '3 copied values − 1 updated value = 2 stale values', [
    'One customer address is copied into three files.',
    'Updating only one copy leaves two copies disagreeing.',
    'A DBMS keeps one row and coordinates every subsequent read and write.',
  ]),
  'm01-l02': d('A relationship needs a navigation rule', '1,000 books × 2 authors = 2,000 author–book links', [
    'A junction relation stores one row for each book–author pair.',
    'Hierarchical, network, relational, and document models choose different navigation structures.',
    'The model is selected by the relationship shape and constraints, not by fashion.',
  ]),
  'm01-l03': d('One database, several views', '1 conceptual relation + 2 external views + 1 internal access path = 4 artifacts', [
    'A user view and an administrator view share the same conceptual relation.',
    'Adding an index changes the internal access path.',
    'The external queries and logical relation remain stable: physical independence.',
  ]),
  'm01-l04': d('One query crosses five handoffs', '5 stages → 4 handoffs', [
    'Parse the SQL text into an AST.',
    'Bind names and choose a physical plan.',
    'Execute operators and read or write storage pages.',
    'The result tuple is produced only after those handoffs complete.',
  ]),
  'm01-l05': d('Four statements, four language categories', '4 statements ÷ 4 categories = 1 example per category', [
    'CREATE INDEX is DDL, UPDATE is DML, GRANT is DCL, and ROLLBACK is TCL.',
    'One client connection carries each request to the server.',
    'The category describes the statement’s purpose, not its transactional behavior.',
  ]),

  'm02-l01': d('Count the stored attribute values', '1 composite address (2 parts) + 2 phone rows = 4 values', [
    'A composite attribute contributes its two component values.',
    'Two phone numbers require two multivalued rows.',
    'A key identifies the customer while the model preserves those distinctions.',
  ]),
  'm02-l02': d('Cardinality from real rows', '30 orders ÷ 10 customers = 3 orders per customer on average', [
    'Each order references exactly one customer: a 1:N relationship.',
    'Two customers may have no orders, so participation can be optional.',
    'Thirty foreign-key references connect the orders to their parents.',
  ]),
  'm02-l03': d('Identify a weak entity', '100 books × 3 copies = 300 dependent copy rows', [
    'BookCopy is identified by ISBN + copy_no.',
    'The identifying relationship supplies the book identity.',
    'A ternary relationship has three participating entity types; its cardinality must be stated explicitly.',
  ]),
  'm02-l04': d('Inheritance keeps identity', '1 superclass + 4 subclass tables = 5 relations', [
    'Each subclass inherits the superclass key rather than inventing a second identity.',
    'Aggregation groups related entities without losing their keys.',
    'The mapping choice depends on the inheritance and query workload.',
  ]),
  'm02-l05': d('Minimum table count', '3 entity tables + 1 M:N junction = 4 tables', [
    'Three entities become three relations.',
    'A many-to-many relationship needs one junction relation.',
    'A 1:N relationship can instead use a foreign key, so the count depends on cardinality.',
  ]),

  'm03-l01': d('NULL changes the truth value', 'TRUE ∧ UNKNOWN = UNKNOWN; FALSE ∧ UNKNOWN = FALSE', [
    'A relation with 3 tuples and 2 attributes contains 6 attribute values.',
    'Comparisons involving NULL produce UNKNOWN, not TRUE or FALSE.',
    'IS NULL tests for missing values explicitly and returns a definite Boolean.',
  ]),
  'm03-l02': d('Remove non-minimal superkeys', '2 superkeys − 1 non-minimal superkey = 1 candidate key', [
    'If order_id is unique, {order_id} and {order_id, product_id} are both superkeys.',
    'The second superkey contains an unnecessary attribute.',
    'The minimal unique set is the candidate key.',
  ]),
  'm03-l03': d('Check referential integrity', '100 order references + 1 invalid parent → constraint violation', [
    'Every order must reference an existing customer.',
    'An invalid parent reference is rejected rather than counted as valid.',
    'CASCADE or RESTRICT defines what happens to dependent orders on deletion.',
  ]),
  'm03-l04': d('Compare equivalent query languages', '2 equivalent query formulations → the same 2 CS students', [
    'Select students in CS using relational algebra.',
    'Calculus expresses the same dept_name = CS predicate.',
    'Both formulations return Neha and Dev; relational completeness concerns equivalent expressive power.',
  ]),

  'm04-l01': d('Track relation sizes through operators', 'R × S = 4 × 3 = 12 tuples; selection keeps 2 of 4', [
    'Selection filters tuples; projection chooses attributes.',
    'The Cartesian product creates every R–S pair.',
    'Set operations require compatible schemas and apply set semantics.',
  ]),
  'm04-l02': d('Compare join row rules', '3 × 4 = 12 cross-join rows; an equijoin keeps 2 matches', [
    'An inner join returns only matching pairs.',
    'A left join adds one unmatched left row with NULL-padded right columns.',
    'Semi and anti joins test existence rather than returning every matched column.',
  ]),
  'm04-l03': d('Relational division by coverage', '2 of 3 students satisfy the required set {CS101, CS301}', [
    'Filter enrollments to CS101 and CS301, then group by student.',
    'Neha and Dev each have both required courses; Sara has only MA101.',
    'The HAVING count equals the required set size of 2.',
  ]),
  'm04-l04': d('Read calculus as a predicate', '2 of 3 students satisfy the CS department predicate', [
    'Neha and Dev satisfy the predicate; Sara does not.',
    'TRC describes tuples for which a condition is true.',
    'DRC describes attribute values; both languages are declarative.',
  ]),
  'm04-l05': d('Algebra to SQL without losing set semantics', '3 courses → 2 with 4 credits → 2 titles', [
    'Select CS101 and CS301, the courses with four credits.',
    'Project their titles without changing the selected rows.',
    'SQL and algebra must produce the same result and cardinality.',
  ]),

  'm05-l01': d('Follow rows through logical clause order', '3 students → 2 departments → 1 department with COUNT > 1', [
    'The seed has three students in two departments: CS = 2 and Math = 1.',
    'GROUP BY forms the departments; HAVING keeps only CS with COUNT(*) > 1.',
    'SELECT and ORDER BY shape the final result.',
  ]),
  'm05-l02': d('Encode three integrity promises', '3 constraints × 1 invalid operation = 3 rejection checks', [
    'A primary key enforces entity integrity.',
    'A foreign key enforces referential integrity; CHECK enforces a domain rule.',
    'Safe schema evolution preserves existing data and states each constraint’s scope.',
  ]),
  'm05-l03': d('See why NOT IN can return zero rows', '4 customers: 1 Delhi + 1 NULL + 2 other cities', [
    'city = \'Delhi\' returns 1 row and city IS NULL returns 1 row.',
    'If a NOT IN subquery contains NULL, some comparisons become UNKNOWN.',
    'Use NOT EXISTS for an anti-join when missing values are possible.',
  ]),
  'm05-l04': d('Predict join cardinality', 'Products ⋈ order_items: INNER = 5, LEFT = 6, CROSS = 25', [
    'INNER JOIN returns the five matched product–item pairs.',
    'LEFT JOIN adds product 102, which has no order item, as a NULL-padded row.',
    'With five products and five items, CROSS JOIN has 5 × 5 = 25 rows.',
  ]),
  'm05-l05': d('Aggregate, filter, then combine', '4 orders → 3 status rows + 1 TOTAL row = 4 rows', [
    'GROUP BY produces PAID = 2, SHIPPED = 1, and CANCELLED = 1.',
    'The second SELECT adds TOTAL = 4.',
    'UNION combines distinct results; INTERSECT and EXCEPT apply the corresponding set rules.',
  ]),
  'm05-l06': d('Count correlated existence checks', '4 customers × 1 correlated check = 4 checks; 3 have orders', [
    'EXISTS tests whether a matching order exists for each customer.',
    'The outer row is returned once even when several orders match.',
    'NOT EXISTS returns the customer without an order and avoids IN’s NULL pitfall.',
  ]),

  'm06-l01': d('View definition versus refresh work', '100 source rows × 2 materialized refreshes = 200 row writes', [
    'A view stores a logical query definition.',
    'A materialized view stores a result that must be refreshed.',
    'The refresh cost is explicit; an ordinary view does not perform those writes.',
  ]),
  'm06-l02': d('Count a recursive hierarchy', '2 roots + 2 children + 1 grandchild = 5 category rows', [
    'The anchor selects Electronics and Books.',
    'The recursive steps find Computers and Databases, then Laptops.',
    'The recursion stops when no new child rows are produced.',
  ]),
  'm06-l03': d('Partition a window calculation', '3 students → 2 partitions (CS = 2, Math = 1)', [
    'PARTITION BY restarts ROW_NUMBER for CS and Math.',
    'ORDER BY determines each sequence and LAG/LEAD neighbour.',
    'A ROWS frame counts physical rows; RANGE uses peer values.',
  ]),
  'm06-l04': d('Count possible trigger events', '1 trigger definition × 3 event types = 3 possible firing paths', [
    'A trigger can be defined for INSERT, UPDATE, or DELETE.',
    'A stored procedure is a named execution unit, not automatically a trigger.',
    'Choose based on invariants and side effects; avoid hidden cascading work.',
  ]),
  'm06-l05': d('Track semi-structured values and time', '5 arrays × 2 elements = 10 elements; 100 enrollments remain 100 rows', [
    'JSON and arrays can contain nested values without adding table columns.',
    'Temporal predicates still need an explicit time range.',
    'Semi-structured storage changes representation, not the need for query semantics.',
  ]),

  'm07-l01': d('See the update anomaly numerically', '4 order rows; Delhi appears in 2 rows', [
    'The join shows Delhi repeated across two order rows.',
    'Changing only one repeated city leaves the other row inconsistent.',
    'Store the city once in customers and reference customer_id from each order.',
  ]),
  'm07-l02': d('Compute attribute closure', 'Start {A}; add B, C, D → A⁺ = {A,B,C,D}', [
    'A → B adds B to the closure.',
    'B → C and C → D then add C and D.',
    'A determines every attribute, so the one-attribute set is a candidate key.',
  ]),
  'm07-l03': d('Simplify without changing meaning', '3 original rules − 1 duplicate = 2 canonical rules', [
    'A → C makes B extraneous in AB → C.',
    'Replace AB → C with A → C and remove the duplicate.',
    'The remaining A → B and A → C form the canonical cover.',
  ]),
  'm07-l04': d('Locate normal-form violations', '1 partial-key FD + 1 transitive FD = 2 dependency problems', [
    'The enrollment key is StudentID + CourseID.',
    'CourseID → Instructor is partial; a non-prime transitive dependency violates 3NF.',
    'Move each dependent fact to a relation where its determinant is a key.',
  ]),
  'm07-l05': d('Reconstruct rows and check rules separately', '4 orders + 4 customers → 4 joined rows', [
    'Join orders to customers on the shared customer_id foreign key.',
    'Each order has one customer, so the join preserves one row per order.',
    'Lossless join and dependency preservation are separate checks.',
  ]),
  'm07-l06': d('Explain 3NF but not BCNF', '1 BCNF violation; 1 prime right-side attribute permits the 3NF exception', [
    'AB is a candidate key and C → A violates BCNF.',
    'A is prime, so the FD is allowed by the 3NF definition.',
    'Decomposing on C can lose AB → C; dependency preservation must be checked.',
  ]),
  'm07-l07': d('Avoid an independent cross product', '2 teachers × 3 books = 6 pairs; separate facts need 2 + 3 = 5 rows', [
    'Storing every teacher–book combination repeats independent facts.',
    'CourseTeacher and CourseBook store the two relationships separately.',
    '4NF addresses nontrivial MVDs; 5NF addresses join dependencies.',
  ]),

  'm08-l01': d('Compare a simplified I/O model', 'HDD: 10 ms + 0.04 ms = 10.04 ms; SSD: 0.1 ms + 0.04 ms = 0.14 ms', [
    'Assume a 4 KB transfer at 100 MB/s takes about 0.04 ms.',
    'Add the device’s seek or access latency to the transfer time.',
    'Sequential reads amortize access cost across many pages; random reads do not.',
  ]),
  'm08-l02': d('Calculate blocking factor', '⌊4096 ÷ 180⌋ = 22 records/block; ⌈100,000 ÷ 22⌉ = 4,546 blocks', [
    'Divide usable page bytes by record bytes and round down.',
    'Divide the record count by the blocking factor and round up.',
    'The result is a teaching model; real pages also contain headers and metadata.',
  ]),
  'm08-l03': d('Pack tuples into a slotted page', '⌊(4096 − 96) ÷ 196⌋ = 20 tuples', [
    'Reserve 96 bytes for the page header and slot directory.',
    'Each tuple needs a 16-byte header plus 180 bytes of payload.',
    'Twenty tuples fit; larger payloads may require overflow storage.',
  ]),
  'm08-l04': d('Account for buffer capacity and dirty pages', '10 unique pages > 8 frames → capacity pressure', [
    'Ten unique pages cannot all reside in eight frames simultaneously.',
    'Each access can still miss; replacement policy determines which page is evicted.',
    'A dirty eviction needs one write-back; a clean eviction needs none.',
  ]),
  'm08-l05': d('Compare values read by a two-column query', 'Row store: 100 × 10 = 1,000 values; column store: 100 × 2 = 200 values', [
    'A row-oriented layout reads whole rows for a two-column projection.',
    'A column-oriented layout reads only the requested columns.',
    'The workload determines whether the layout advantage is worthwhile.',
  ]),

  'm09-l01': d('Compare dense and sparse index entries', '⌈100,000 ÷ 41⌉ = 2,440 data pages', [
    'A dense index has one entry per record: 100,000 entries.',
    'A sparse index has one entry per data page: 2,440 entries.',
    'The access path and index size depend on the record and page layout.',
  ]),
  'm09-l02': d('Calculate B+ tree fanout and height', '8p + 12(p−1) ≤ 4096 → p ≤ 205; 205² = 42,025 leaves addressable', [
    'Use p block pointers and p−1 separator keys in an internal node.',
    'Solve the inequality and round down to 205 pointers.',
    'With 5,000 leaves, a root and one internal level can address them: 3 levels including leaves.',
  ]),
  'm09-l03': d('Track a split and a merge', '1 full leaf → 2 leaves + 1 promoted separator; 2 leaves → 1 merged leaf', [
    'Insertion splits a full leaf and promotes a separator to its parent.',
    'The tree height grows only when the root splits.',
    'Deletion may merge leaves or redistribute entries to avoid a merge.',
  ]),
  'm09-l04': d('Estimate hash collisions and directory growth', '16 keys ÷ 8 buckets = 2 keys/bucket on average; 1 split adds 1 bucket', [
    'Hash(key) mod B distributes keys across buckets.',
    'A collision chain of 2 means one bucket receives two keys.',
    'Extendible hashing grows the directory; linear hashing splits buckets incrementally.',
  ]),
  'm09-l05': d('Estimate a composite-index lookup', '1,000 rows × 10% department × 50% status = 5 estimated rows (independent selectivity)', [
    'Equality predicates on department and status narrow the candidate rows.',
    'A range on created_at can follow the equality prefix.',
    'A covering index can avoid separate table lookups for the selected columns.',
  ]),
  'm09-l06': d('Account for LSM storage and Bloom false positives', '64 MB memtable + 4 × 16 MB runs = 128 MB; 1,000 lookups × 1% = 10 false positives', [
    'The memtable and sorted runs have separate storage costs.',
    'A Bloom filter can reject some non-existent keys but may produce false positives.',
    'Compaction merges runs and reclaims obsolete versions.',
  ]),
  'm09-l07': d('Reduce vector candidates with IVF', '1,000 vectors ÷ 10 IVF lists = 100 candidates per selected list', [
    'Cosine similarity compares normalized embedding directions.',
    'IVF searches selected lists instead of scanning all 1,000 vectors.',
    'HNSW and IVF trade index construction and search parameters for recall and latency.',
  ]),

  'm10-l01': d('Count query-plan artifacts', '1 SQL statement → AST + bound plan + physical plan + row stream', [
    'Parsing creates structure; binding resolves names.',
    'Logical rewriting produces an equivalent plan.',
    'The optimizer chooses physical operators and the executor produces rows.',
  ]),
  'm10-l02': d('Count external-sort runs and I/O', '⌈1,000 pages ÷ 100 buffers⌉ = 10 initial runs; 1 merge pass can combine them', [
    'Read and write the initial sorted runs.',
    'With 99-way merge fanout, 10 runs fit into one merge pass.',
    'The simplified model charges two passes of reads and writes: about 4,000 page I/Os.',
  ]),
  'm10-l03': d('Compare join work', '100 × 1,000 = 100,000 nested-loop comparisons; an index can reduce this to 100 lookups', [
    'Nested loop compares every left row with the right relation.',
    'An index on the right key can replace many scans with key lookups.',
    'Sort-merge and hash joins choose different preprocessing and memory costs.',
  ]),
  'm10-l04': d('Compare iterator and vectorized execution', '⌈1,000 tuples ÷ 64 per batch⌉ = 16 vectorized batches', [
    'An iterator model requests tuples one at a time through operators.',
    'A vectorized engine processes batches of tuples.',
    'Materialization stores intermediate rows and trades memory for reuse.',
  ]),
  'm10-l05': d('Measure predicate pushdown', '100 × 1,000 = 100,000 joined rows; filtering R to 1 row reduces the join to 1,000', [
    'Apply a valid predicate to R before the join.',
    'The join now processes 1 rather than 100 left rows.',
    'Pushdown is valid only when the predicate and join semantics permit it.',
  ]),
  'm10-l06': d('Use statistics to estimate work', '1,000,000 rows ÷ 100 rows/page = 10,000 pages; 0.1% selectivity ≈ 1,000 rows', [
    'Catalog statistics estimate matching rows.',
    'A clustered result may touch about 10 pages; random lookups can touch up to 1,000.',
    'Histograms and join order change the estimated cost.',
  ]),
  'm10-l07': d('Compare estimate with actual rows', '10,000 actual ÷ 100 estimated = 100× underestimate', [
    'Read the plan before changing the query.',
    'Compare estimated and actual rows to find stale statistics or a bad access path.',
    'Measure again after one deliberate tuning change.',
  ]),

  'm11-l01': d('Separate the four ACID guarantees', '4 guarantees × 1 transaction = 4 checks; commit = 1 durable unit, abort = 0', [
    'Atomicity makes all changes or none visible as a unit.',
    'Consistency preserves declared invariants.',
    'Isolation controls interleaving; durability preserves committed work.',
  ]),
  'm11-l02': d('Build a precedence graph', '6 operations with 2 conflicting pairs → 2 precedence edges', [
    'Add an edge when one transaction must precede another because of a conflict.',
    'An acyclic graph means conflict serializability.',
    'A cycle means the schedule is not conflict serializable.',
  ]),
  'm11-l03': d('Check commit order', 'T1 writes X; T2 reads X; T1 commits after T2 → nonrecoverable', [
    'If T2 reads T1’s write, T1 must commit before T2 commits.',
    'A cascadeless schedule also avoids reading uncommitted data.',
    'Strict schedules additionally prevent reading or overwriting uncommitted values.',
  ]),
  'm11-l04': d('Reproduce a lost update', 'Start 100; two transactions each write 90 → final 90 instead of 80', [
    'Both transactions read the same old balance.',
    'Each writes one new balance, so one update is lost.',
    'Locking or a suitable isolation level prevents the forbidden interleaving.',
  ]),
  'm11-l05': d('Count locks across the 2PL phases', '2 transactions × 2 locks = 4 lock acquisitions', [
    'The growing phase acquires locks; the shrinking phase releases them.',
    'Strict 2PL holds write locks until commit.',
    'Intent locks protect table-level compatibility without locking every row.',
  ]),
  'm11-l06': d('Find a deadlock cycle', 'T1 → T2 → T1 = 2 wait-for edges and 2 deadlocked transactions', [
    'Each transaction waits for a resource held by the other.',
    'A timeout can remove one wait edge and break the cycle.',
    'Wait-die and wound-wait use different transaction-age rules to prevent cycles.',
  ]),
  'm11-l07': d('Apply timestamp priority', 'TS(T1)=10 and TS(T2)=20; a late write by T1 is 1 obsolete write', [
    'Timestamp ordering gives older transactions lower priority.',
    'Thomas’ write rule can ignore an obsolete write instead of aborting.',
    'Optimistic concurrency control validates before commit in two phases.',
  ]),
  'm11-l08': d('Count visible and obsolete versions', '1 snapshot + 3 new versions → 1 obsolete version after readers finish', [
    'A snapshot reader sees the version visible at its start time.',
    'Concurrent writers create new versions without changing that snapshot.',
    'Vacuum reclaims versions only after no reader needs them; HOT can avoid an index update.',
  ]),

  'm12-l01': d('Evaluate the buffer policy matrix', '2 steal choices × 2 force choices = 4 buffer policies', [
    'Steal/no-steal controls whether uncommitted pages can be evicted.',
    'Force/no-force controls whether committed pages must be written immediately.',
    'WAL ordering is required when dirty uncommitted pages can reach disk.',
  ]),
  'm12-l02': d('Order log and data writes', 'LSNs 100, 101, 102 → 3 durable log records before 1 data-page flush', [
    'Write the log records before the corresponding data page.',
    'A crash can then replay the changes during redo.',
    'Deferred and immediate update differ in when data pages are written.',
  ]),
  'm12-l03': d('Find a safe checkpoint boundary', 'Checkpoint at LSN 500; active transaction began at 300 → retain required log suffix', [
    'A consistent checkpoint has a clear recovery boundary.',
    'A fuzzy checkpoint must account for active transactions and dirty pages.',
    'Truncate only the log prefix that recovery no longer needs.',
  ]),
  'm12-l04': d('Count ARIES recovery actions', '2 committed updates to redo + 1 active update to undo + 1 CLR = 4 actions', [
    'Analysis reconstructs transaction and page state.',
    'Redo repeats committed history, including updates already on disk.',
    'Undo rolls back incomplete work and writes compensation log records.',
  ]),
  'm12-l05': d('Retain page versions for recovery', '1 old root + 1 new root = 2 page versions', [
    'Copy-on-write installs a new root instead of overwriting the old page.',
    'The old version remains available for snapshot or point-in-time recovery.',
    'PITR chooses a snapshot and replays the required log sequence.',
  ]),

  'm13-l01': d('Count visible rows and injection safety', '5 users − 2 denied by RLS = 3 visible rows; 1 bound parameter keeps SQL structure fixed', [
    'Roles and row-level policies determine which rows a user can read.',
    'Encryption protects data at rest and in transit.',
    'Parameterized queries prevent one input value from changing SQL syntax.',
  ]),
  'm13-l02': d('Compare transactional and analytical work', '1,000 orders → 1,000 fact rows; star schema = 1 fact + 3 dimensions = 4 tables', [
    'OLTP performs many small writes and lookups.',
    'OLAP scans and aggregates large fact tables.',
    'Dimension tables supply readable context for the fact rows.',
  ]),
  'm13-l03': d('Compare aggregate and relation shapes', '1 document with 3 nested fields vs 1 relation row + 2 foreign keys', [
    'Document systems optimize self-contained aggregates.',
    'Relational systems optimize shared keys and constraints across relations.',
    'Polyglot persistence chooses a store for each workload, not one universal model.',
  ]),
  'm13-l04': d('Compare vector search candidate sets', '1,000 vectors × 128 dimensions; 1,000 ÷ 10 IVF lists = 100 candidates/list', [
    'Cosine similarity uses dot product divided by the two vector norms.',
    'IVF narrows the search to selected lists.',
    'Hybrid search combines keyword and vector signals into one ranked result set.',
  ]),

  'm14-l01': d('Check quorum intersection', 'N=3, R=2, W=2 → R + W = 4 > 3', [
    'Read and write quorums must overlap by at least one replica.',
    'The inequality prevents two quorums from being disjoint.',
    'Replication lag can still make a stale read visible after one write.',
  ]),
  'm14-l02': d('Balance shards and move a hotkey', '1,000 keys ÷ 4 shards = 250 keys/shard; move 150 keys from a 400-key hot shard', [
    'Hash partitioning distributes keys approximately evenly.',
    'A 400-key shard is 150 keys above the 250-key average.',
    'Consistent hashing uses virtual nodes to reduce movement during rebalancing.',
  ]),
  'm14-l03': d('Reason about a partition', '3 nodes with 2 available → choose consistency or availability during the partition', [
    'CAP describes the trade-off when a network partition prevents coordination.',
    'Linearizability requires one coherent order for a completed write and later read.',
    'Eventual consistency allows temporary lag; PACELC also considers latency after healing.',
  ]),
  'm14-l04': d('Count distributed commit votes', '2PC with 2 participants → 2 prepare votes + 2 commit decisions', [
    'Each participant votes to prepare before the coordinator decides.',
    'Raft with 3 voters requires a majority of 2.',
    'An outbox writes the event and business change atomically; idempotency makes retries safe.',
  ]),
  'm14-l05': d('Scale compute independently', '2 compute instances + 1 shared storage volume → scale compute without rewriting storage', [
    'Cloud-native separation lets compute instances scale independently.',
    'A global timestamp can order transactions across distributed replicas.',
    'HTAP serves transactional and analytical workloads with different trade-offs.',
  ]),
  'm14-l06': d('Estimate queueing and cache savings', '100 requests ÷ 10 connections → up to 90 queued; 80 cache hits avoid 80 origin queries', [
    'A connection pool limits concurrent work; excess requests wait.',
    'Cache-aside reads avoid origin queries on hits.',
    'Observability and additive migrations make production changes measurable and reversible.',
  ]),
};

export function getLessonDerivation(lessonId: string): LessonMath | undefined {
  return lessonDerivations[lessonId];
}
