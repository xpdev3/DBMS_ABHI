# DBMS Universe — Master Content Research Catalog (Chapters, Lessons, Subtopics & Multi-Source Intelligence)

**Document Scope:** Pure Content Research & Encyclopedic Curriculum Dossier (No UI/Frontend Engineering Specs)  
**Research Baseline Date:** December 2026  
**Synthesized From:** University Curricula (CMU, MIT, Berkeley, Stanford, IIT/NPTEL, AKTU), GATE CS Syllabus, Foundational Textbooks & Research Papers, Official DBMS Documentation, Production Engineering Blogs, Interactive Learning Platforms, and Developer Forums (Stack Overflow, DBA Stack Exchange, Hacker News, Reddit)

---

## 1. Multi-Source Content Intelligence Audit

No single source covers DBMS completely. Cross-verifying across seven distinct source ecosystems exposes complementary strengths and critical blind spots:

| Source Ecosystem | Primary Sources Studied | Unique Content Strengths | Blind Spots / What Must Be Supplemented |
| :--- | :--- | :--- | :--- |
| **University Curricula** | CMU 15-445/645 & 15-721, MIT 6.5830/6.5831 (Spring 2026), UC Berkeley CS 186, Stanford CS 145/245, IIT Kharagpur/Madras NPTEL, AKTU `BCS501`/`BCS551` | Structured dependency ordering, storage/buffer internals (CMU/MIT), formal algebra & normalization (IIT/AKTU), lab project rigor | Often under-cover modern cloud-native operational patterns (CDC, Outbox, PgBouncer, keyset pagination, MVCC vacuum outages) |
| **Competitive & University Exams** | GATE CS Section 9 (2025/2026), AKTU `BCS501` | High-precision mathematical edge cases: B/B+ tree order & height math, minimum ER tables, FD canonical cover, lossless join, conflict vs view serializability, SQL `NULL` / correlated subquery traps | Rarely test real query execution plans, LSM-trees, distributed consensus, or practical schema evolution |
| **Textbooks & Papers** | Silberschatz (7e), Elmasri (7e), Ramakrishnan (3e), Garcia-Molina (2e), Kleppmann *DDIA* (2e, 2026), Alex Petrov *Database Internals*, Codd (1970), Chen (1976), Gray (1975), ARIES (1992), Berenson (1995), O'Neil LSM (1996), Dynamo (2007), Spanner (2012) | Formal theorems, proofs, precise definitions, hardware I/O cost models, and foundational algorithms | Static prose; classical textbooks lag behind 2020s columnar/vector/cloud-native storage separation (*DDIA* 2e and Petrov bridge this) |
| **Official DBMS Docs** | PostgreSQL 19.0, MySQL 8.4 LTS, SQLite 3, Oracle 21c, MongoDB, SQL Server 2025 | Ground-truth dialect behavior, exact MVCC/HOT/autovacuum rules, `EXPLAIN` semantics, locking differences (InnoDB gap locks vs PG SSI) | Reference-oriented rather than pedagogical; engine-specific without cross-DBMS comparative framing |
| **Engineering Blogs** | Google Spanner, Amazon Aurora/DynamoDB, Meta TAO/MyRocks, Uber (PG→MySQL & Docstore), Netflix (Active-Active & CockroachDB), Discord (ScyllaDB), Stripe Ledger/Idempotency, Square Books | Real-world failure modes, scale thresholds, write/read/space amplification trade-offs, and migration post-mortems | Skip introductory theory; assume strong fundamentals in indexing, MVCC, and replication |
| **Interactive Platforms** | RelaX, USFCA Visualizations, CMU BusTub, Hermitage, Jepsen, SQLBolt, pgexercises, SQLZoo, Mode/ThoughtSpot, Use The Index Luke, PlanetScale, LeetCode DB, DataLemur | Hands-on query fluency, intuitive visual mental models (B+ tree splits, operator trees, isolation anomaly tables) | Fragmented; SQL interview sites ignore storage/internals while visualizers lack a cohesive syllabus |
| **Developer Forums** | Stack Overflow, DBA Stack Exchange, Hacker News, Reddit (`r/Database`, `r/PostgreSQL`, `r/dataengineering`) | Authentic recurring confusion, real-world anti-patterns, subtle optimizer quirks, and hardware/OS traps that textbooks omit | Unstructured, sometimes dated or engine-version-specific; every claim must be cross-verified against official docs |

---

## 2. Developer Forum & Community Pain-Point Compendium

These recurring real-world questions and debates—surfaced across Stack Overflow, DBA Stack Exchange, and Hacker News—directly inform our lesson "Misconception Traps" and practical engineering callouts:

| # | Recurring Community Pain Point | Verified Technical Root Cause & Best Practice | Verified Community / Doc Reference |
| :--- | :--- | :--- | :--- |
| **1** | **"Does a composite index on `(A, B)` also optimize `WHERE A = ?`—and should I drop index `(A)`?"** | Yes for B-tree indexes (leftmost prefix rule). A standalone `(A)` index is usually redundant and wastes write I/O + buffer cache, though `(A, B)` is wider and gains less from PG 13+ index deduplication. For `WHERE B = ?`, `(A, B)` cannot be used efficiently (unless rare index skip scan applies). | [DBA.SE #27481 (Erwin Brandstetter)](https://dba.stackexchange.com/questions/27481/is-a-composite-index-also-good-for-queries-on-the-first-field) |
| **2** | **"Should the most selective column always go first in a composite index?"** | **Myth.** Column order depends on *query predicates*: **Equality (`=`) columns first → Range (`>`, `<`, `BETWEEN`) columns second → `ORDER BY` columns third**. Among multiple equality columns, putting the column queried standalone first maximizes index reuse; lower-cardinality leading equality columns can even improve key compression. | [DBA.SE #160649](https://dba.stackexchange.com/questions/160649/composite-indexes-most-selective-column-first) |
| **3** | **"Why did MySQL/Postgres ignore my index (`key: NULL` in `EXPLAIN`)?"** | When the optimizer estimates a predicate matches a large fraction of the table (commonly `~15–25%+`), random index-to-heap lookups cost more I/O than a sequential scan. Also caused by non-sargable predicates (`WHERE LOWER(col) = ...`), type mismatches, or stale statistics. | [Stack Overflow #51659624](https://stackoverflow.com/questions/51659624/mysql-index-is-null-but-there-are-available-keys) |
| **4** | **"Why does `OFFSET 100000 LIMIT 10` crawl, and how does Keyset Pagination handle `NULL`s?"** | `OFFSET` must scan and discard 100,000 rows ($O(N)$). **Keyset (cursor) pagination** (`WHERE (sort_col, id) > ($1, $2) ORDER BY sort_col, id LIMIT 10`) stays $O(\log N)$ via B+ tree seek, but requires a deterministic `NOT NULL` tie-breaker (`id`) and `COALESCE` expressions indexed if sorting nullable columns. | [Stack Overflow #64284579 (Laurenz Albe)](https://stackoverflow.com/questions/64284579/keyset-pagination-with-null-values); [SO #57223858](https://stackoverflow.com/questions/57223858/indexing-for-keyset-pagination-in-mysql) |
| **5** | **"Should I put a `UUIDv4` primary key and index every UUID foreign key?"** | Random `UUIDv4` inserts scatter across B+ tree leaf pages, causing heavy page splits, ~50% page fill fragmentation, poor buffer cache locality, and 16-byte key bloat in every InnoDB secondary index. Prefer `BIGINT` identity or time-ordered `UUIDv7` for B+ tree clustered/primary keys. | [DBA.SE #324377](https://dba.stackexchange.com/questions/324377/what-cons-should-i-consider-if-i-put-index-on-every-uuid-column-in-my-database); [PlanetScale B-Trees](https://planetscale.com/blog/btrees-and-database-indexes) |
| **6** | **"PostgreSQL MVCC bloat, tuple alignment padding & undo-log vs append-only MVCC"** | PostgreSQL's append-only heap MVCC copies entire rows on updates (requiring `autovacuum` and risking XID wraparound if blocked) vs Oracle/InnoDB undo-log rollback segments. Furthermore, column ordering impacts disk size via 8-byte `MAXALIGN` padding (e.g., `bool, bigint, bool, bigint` = 32 B vs `bigint, bigint, bool, bool` = 24 B, plus ~24–30 B tuple header). | [HN #50358702 (Nov 2026)](https://news.ycombinator.com/item?id=50358702); [PostgreSQL 19 Vacuum Docs](https://www.postgresql.org/docs/current/routine-vacuuming.html) |
| **7** | **"Why does `NOT IN (subquery)` return 0 rows when there is a `NULL`?"** | SQL Three-Valued Logic: `x NOT IN (1, NULL)` expands to `x <> 1 AND x <> NULL`, which evaluates to `UNKNOWN` for every row. Use `NOT EXISTS` or filter `WHERE col IS NOT NULL`. | SQL Standard / Core SQL Docs |
| **8** | **"Why did `REPEATABLE READ` still let two users overdraw / create Write Skew?"** | ANSI SQL-92 omitted Lost Updates and Write Skew (Berenson et al. 1995). Snapshot Isolation (`REPEATABLE READ` in Postgres/InnoDB) isolates reads to a snapshot, so disjoint writes violating a cross-row invariant succeed unless using `SERIALIZABLE` (SSI) or explicit `SELECT ... FOR UPDATE`. | [Hermitage (Kleppmann)](https://github.com/ept/hermitage); Berenson et al. (1995) |

---

## 3. Master Hierarchical Content Catalog (14 Chapters · 76 Lessons · Full Subtopic Tree)

Each chapter below enumerates every lesson, granular subtopic, required mathematical formula or technical construct, common edge case, and verified source anchor.

---

### Chapter 1 (Module 01): Database Foundations, History & Architecture
*Tracks: Academic, GATE, AKTU Unit I, Practical*

- **Lesson 1.1 — Why Databases Exist: File Systems vs. DBMS**
  - *Subtopics:* Evolution from flat files/CSVs to DBMS; Data redundancy and inconsistency; Difficulty in accessing data; Data isolation; Integrity problems; Atomicity problems on crashes; Concurrent-access anomalies; Security problems; When a plain file or SQLite beats a client-server DBMS.
- **Lesson 1.2 — History of Data Models: Hierarchical, Network, Relational & Beyond**
  - *Subtopics:* Hierarchical model (IMS, tree pointers); Network model (CODASYL, sets/owners); E.F. Codd's 1970 Relational revolution (separating logical meaning from physical pointers); Object-Oriented & Object-Relational models; NoSQL wave (2000s); NewSQL & Cloud-Native HTAP (2010s–2020s).
- **Lesson 1.3 — Three-Schema Architecture & Data Independence**
  - *Subtopics:* ANSI-SPARC three levels (External/View level, Conceptual/Logical level, Internal/Physical level); Schema vs. Instance (Intension vs. Extension); Logical Data Independence (adding columns/views without breaking apps); Physical Data Independence (changing B+ tree/storage without rewriting SQL).
- **Lesson 1.4 — Anatomy of a Modern DBMS (End-to-End Architecture)**
  - *Subtopics:* Transport/Connection Manager; Query Processor (Tokenizer, Parser, Binder/Catalog, Rewriter, Cost-Based Optimizer, Execution Engine); Storage Manager (Access Methods, Buffer Pool Manager, Disk/File Manager); Transaction Manager (Lock Manager, Log/WAL Manager, Recovery Manager); Process-per-connection (PostgreSQL) vs. Thread-per-connection (MySQL) vs. Embedded in-process (SQLite).
- **Lesson 1.5 — Database Languages, Interfaces & Users**
  - *Subtopics:* DDL (Data Definition Language & Data Dictionary/System Catalog); DML (Procedural vs. Declarative); DCL (`GRANT`/`REVOKE`); TCL (`COMMIT`/`ROLLBACK`/`SAVEPOINT`); Database users (DBA, Database Designers, Application Developers, End Users); Programmatic access (ODBC/JDBC, Prepared Statements, ORMs & the N+1 query trap).

---

### Chapter 2 (Module 02): Conceptual Data Modeling (ER & EER)
*Tracks: Academic, GATE, AKTU Unit I, Practical*

- **Lesson 2.1 — Entities, Attributes & Keys (Peter Chen Model)**
  - *Subtopics:* Entity vs. Entity Set; Simple vs. Composite attributes; Single-valued vs. Multivalued attributes; Stored vs. Derived attributes; `NULL` attributes; Domain of an attribute; Key attributes (Superkey, Candidate Key, Primary Key); Chen vs. Crow's Foot diagram notations.
- **Lesson 2.2 — Relationships, Cardinality & Participation Constraints**
  - *Subtopics:* Relationship vs. Relationship Set; Degree of relationship (Unary/Recursive, Binary, Ternary); Mapping cardinalities (1:1, 1:N, N:1, M:N); Total vs. Partial participation (double line vs. single line); Descriptive attributes on relationships; `(min, max)` structural notation.
- **Lesson 2.3 — Weak Entities, Identifying Relationships & Higher-Degree Relationships**
  - *Subtopics:* Strong vs. Weak entity sets; Owner (identifying) entity; Identifying relationship (total participation + many-to-one); Partial key (discriminator); Composite primary key formation (`Owner_PK + Partial_Key`); Converting ternary relationships vs. multiple binary relationships (why they are NOT equivalent).
- **Lesson 2.4 — Enhanced ER (EER) Modeling**
  - *Subtopics:* Superclass and Subclass; Specialization (top-down) vs. Generalization (bottom-up); Attribute inheritance; Completeness constraint (Total vs. Partial); Disjointness constraint (Disjoint `d` vs. Overlapping `o`); Aggregation (modeling a relationship of a relationship); Union types (Categories).
- **Lesson 2.5 — Systematic ER/EER-to-Relational Mapping & Minimum Table Counting**
  - *Subtopics:* 7-step Elmasri/Silberschatz reduction algorithm; Merging 1:1 and 1:N tables under total vs. partial participation (high-yield GATE minimum-table calculation); M:N junction tables; Multivalued attribute tables; EER mapping strategies (Single Table Inheritance / NULLs, Class Table Inheritance / Joins, Concrete Table Inheritance / Unions).

---

### Chapter 3 (Module 03): The Relational Model & Integrity Constraints
*Tracks: Academic, GATE, AKTU Unit II, Practical*

- **Lesson 3.1 — Relations, Tuples, Domains & Three-Valued Logic (`NULL`)**
  - *Subtopics:* Mathematical definition of a relation ($R \subseteq D_1 \times D_2 \times \dots \times D_n$); Tuple, Attribute, Degree (arity), Cardinality; Unordered set properties; SQL Three-Valued Logic (`TRUE`, `FALSE`, `UNKNOWN`) truth tables for `AND`, `OR`, `NOT`; `NULL` semantics in `UNIQUE`, `GROUP BY`, `ORDER BY` (`NULLS FIRST/LAST`).
- **Lesson 3.2 — Keys Taxonomy & Primary Key Engineering**
  - *Subtopics:* Superkey (formal & counting formula: $2^{n-k}$ for single key of size $k$); Candidate Key; Primary Key; Alternate Key; Foreign Key; Natural Keys vs. Surrogate Keys; Production PK engineering: `INT`/`BIGINT` auto-increment vs. `UUIDv4` (random B+ tree fragmentation) vs. `UUIDv7` / ULID / Snowflake IDs (time-ordered).
- **Lesson 3.3 — Integrity Constraints & Referential Actions**
  - *Subtopics:* Domain constraints (`CHECK`, `NOT NULL`, enums); Entity Integrity (PK cannot be `NULL`); Referential Integrity (FK must match referenced PK/UNIQUE or be `NULL`); Cascading behaviors on `DELETE`/`UPDATE` (`RESTRICT`, `NO ACTION`, `CASCADE`, `SET NULL`, `SET DEFAULT`); Deferred vs. Immediate constraint checking.
- **Lesson 3.4 — Codd's 12 Rules & Relational Completeness**
  - *Subtopics:* Foundation Rule (Rule 0) through Nonsubversion Rule (Rule 12); Practical deviations in SQL (duplicate rows/bags, column ordering, `NULL` inconsistencies); Relational completeness definition.

---

### Chapter 4 (Module 04): Relational Algebra & Relational Calculus
*Tracks: Academic, GATE, AKTU Unit II*

- **Lesson 4.1 — Core Unary & Set-Theoretic Operators**
  - *Subtopics:* Selection ($\sigma_p(R)$ — horizontal filter, commutativity); Projection ($\pi_L(R)$ — vertical filter, duplicate elimination); Union ($\cup$), Set Difference ($-$), Intersection ($\cap$); Union-compatibility rules; Cartesian Product ($\times$) and cardinality product $|R| \times |S|$; Rename ($\rho$).
- **Lesson 4.2 — Join Operators in Relational Algebra**
  - *Subtopics:* Theta Join ($\bowtie_\theta$); Equi-Join; Natural Join ($\bowtie$ — common attributes, min/max output tuples, GATE bounds); Left/Right/Full Outer Joins ($\mathrel{\text{⟕}}, \mathrel{\text{⟖}}, \mathrel{\text{⟗}}$); Semi-Join ($\ltimes$) and Anti-Join ($\triangleright$); Self-Joins.
- **Lesson 4.3 — Relational Division ($\div$) & Extended Relational Algebra**
  - *Subtopics:* Formal definition of Division ($R(A, B) \div S(B) = \pi_A(R) - \pi_A((\pi_A(R) \times S) - R)$); "For all" queries (e.g., students enrolled in *all* CS courses); Generalized projection (arithmetic expressions); Grouping & Aggregation ($\mathcal{G}$); Set vs. Bag (multiset) relational algebra.
- **Lesson 4.4 — Tuple Relational Calculus (TRC) & Domain Relational Calculus (DRC)**
  - *Subtopics:* Declarative vs. Procedural query languages; TRC syntax $\{t \mid P(t)\}$; Free vs. Bound tuple variables; Existential ($\exists$) and Universal ($\forall$) quantifiers; Implication ($A \to B \equiv \neg A \lor B$); DRC syntax $\{\langle x_1, \dots, x_n \rangle \mid P(x_1, \dots, x_n)\}$.
- **Lesson 4.5 — Safety of Expressions, Equivalence & RA ↔ SQL Translation**
  - *Subtopics:* Unsafe expressions producing infinite relations ($\{t \mid \neg (t \in R)\}$); Domain of a formula $\text{dom}(P)$; Codd's Theorem (equivalence of Basic RA, Safe TRC, and Safe DRC); Translating complex $\forall$ / Division expressions into SQL (`NOT EXISTS ... EXCEPT` / `GROUP BY ... HAVING COUNT(DISTINCT ...) = ...`).

---

### Chapter 5 (Module 05): Core SQL & Query Composition
*Tracks: Academic, GATE, AKTU Unit II, Practical*

- **Lesson 5.1 — Logical Execution Order of a SQL Query**
  - *Subtopics:* `FROM` → `JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `DISTINCT` → `ORDER BY` → `LIMIT/OFFSET`; Why column aliases defined in `SELECT` fail in `WHERE` and `HAVING` (standard SQL) yet work in `ORDER BY`.
- **Lesson 5.2 — DDL, Data Types, Constraints & Safe Schema Evolution**
  - *Subtopics:* Numeric (`INT`, `BIGINT`, `NUMERIC/DECIMAL` for money — never `FLOAT`!), String (`CHAR`, `VARCHAR`, `TEXT` — PG vs MySQL storage reality), Temporal (`TIMESTAMP` vs `TIMESTAMPTZ` in UTC), Boolean; `CREATE TABLE`, `ALTER TABLE` (online vs locking migrations), `DROP` vs `TRUNCATE` vs `DELETE`.
- **Lesson 5.3 — Filtering, Pattern Matching & `NULL` Pitfalls**
  - *Subtopics:* `BETWEEN` (inclusive bounds), `IN`, `LIKE` / `ILIKE` (leading wildcard `%foo` breaks B+ tree!), `SIMILAR TO` / Regex; `IS NULL` / `IS NOT NULL`; `COALESCE`, `NULLIF`, `CASE WHEN`; The `NOT IN` + `NULL` empty-set trap.
- **Lesson 5.4 — Visual Joins Mastery & Anti-Patterns**
  - *Subtopics:* `INNER JOIN`, `LEFT/RIGHT/FULL OUTER JOIN`, `CROSS JOIN`, Self-Joins; Crucial difference between placing a filter in `ON` vs `WHERE` during a `LEFT JOIN` (accidental conversion to `INNER JOIN`); Join fan-out / duplicate-row multiplication trap in aggregations.
- **Lesson 5.5 — Grouping, Aggregation & Set Operations**
  - *Subtopics:* `COUNT(*)` vs `COUNT(col)` vs `COUNT(DISTINCT col)`; `SUM`, `AVG`, `MIN`, `MAX` ignoring `NULL`; `GROUP BY` functional dependency rules (MySQL `ONLY_FULL_GROUP_BY`); `HAVING` vs `WHERE`; `GROUPING SETS`, `ROLLUP`, `CUBE`; `UNION` vs `UNION ALL` (deduplication cost), `INTERSECT`, `EXCEPT`/`MINUS`.
- **Lesson 5.6 — Subqueries: Correlated, Uncorrelated, `EXISTS`, `ANY` & `ALL`**
  - *Subtopics:* Scalar, row, and table subqueries; Subqueries in `SELECT`, `FROM` (derived tables), and `WHERE`; Correlated subqueries (outer-row re-evaluation & decorrelation); `EXISTS` / `NOT EXISTS` short-circuiting vs `IN` / `NOT IN`; `ANY`/`SOME` and `ALL` semantics with empty sets and `NULL`.

---

### Chapter 6 (Module 06): Advanced SQL, Views, Window Functions & Programmability
*Tracks: Practical, Academic, AKTU Unit II*

- **Lesson 6.1 — Views & Materialized Views**
  - *Subtopics:* Virtual views as stored queries (security, logical data independence); Updatable views (`WITH CHECK OPTION`, why joins/aggregates block updates); Materialized views (precomputed physical storage, `REFRESH MATERIALIZED VIEW [CONCURRENTLY]`, staleness vs. read latency).
- **Lesson 6.2 — Common Table Expressions (CTEs) & Recursive CTEs**
  - *Subtopics:* `WITH` clauses for readability and modularity; Materialized vs. Inlined CTEs (PostgreSQL 12+ `AS MATERIALIZED` / `NOT MATERIALIZED`); `WITH RECURSIVE` anatomy (Anchor member `UNION ALL` Recursive member + termination condition); Solving org charts, category trees, bill-of-materials, graph shortest paths, and cycle detection (`CYCLE` / path arrays).
- **Lesson 6.3 — Window Functions Deep Dive**
  - *Subtopics:* Why window functions preserve row granularity unlike `GROUP BY`; `OVER (PARTITION BY ... ORDER BY ... frame_clause)`; Frame semantics: `ROWS` vs `RANGE` vs `GROUPS`, `UNBOUNDED PRECEDING`, `CURRENT ROW`, `N FOLLOWING`; Ranking (`ROW_NUMBER`, `RANK`, `DENSE_RANK`, `NTILE`); Value functions (`LAG`, `LEAD`, `FIRST_VALUE`, `LAST_VALUE` default frame trap!); Running totals, moving averages, Top-$N$ per group, gaps-and-islands.
- **Lesson 6.4 — Stored Procedures, Functions, Cursors & Triggers**
  - *Subtopics:* `CREATE FUNCTION` vs `CREATE PROCEDURE` (transaction control); PL/pgSQL & PL/SQL control flow; Cursors (explicit vs. implicit, why set-based SQL beats row-by-row cursors); Triggers (`BEFORE`/`AFTER`, `FOR EACH ROW` vs `FOR EACH STATEMENT`, audit logging); Engineering trade-offs: hidden business logic, debugging difficulty, cascading trigger loops.
- **Lesson 6.5 — Semi-Structured Data (JSON/JSONB), Arrays & Keyset Pagination**
  - *Subtopics:* `JSON` (raw text) vs `JSONB` (binary decomposed + GIN indexing in PostgreSQL); Operators (`->`, `->>`, `@>`, `jsonb_path_query`); When to keep normalized columns vs JSONB; Keyset (cursor) pagination vs `OFFSET` pagination (handling `NULL`s and tie-breaker columns).

---

### Chapter 7 (Module 07): Functional Dependencies & Normalization Theory
*Tracks: Academic, GATE, AKTU Unit III, Practical*

- **Lesson 7.1 — Redundancy, Update Anomalies & Functional Dependencies**
  - *Subtopics:* Insertion, Update, and Deletion anomalies; Formal definition of Functional Dependency ($X \to Y$: if $t_1[X] = t_2[X]$ then $t_1[Y] = t_2[Y]$); Trivial vs. Non-trivial FDs; Full vs. Partial FDs; Transitive FDs; Prime vs. Non-prime attributes.
- **Lesson 7.2 — Armstrong's Axioms, Attribute Closure & Candidate Key Algorithms**
  - *Subtopics:* Soundness and completeness of Armstrong's axioms (Reflexivity, Augmentation, Transitivity); Derived rules (Union, Decomposition, Pseudotransitivity); Computing Attribute Closure $X^+$ in $O(|F| \cdot |U|)$; Systematic candidate key enumeration (L-only, R-only, Both, Neither attribute classification — essential GATE shortcut); Equivalence of two FD sets ($F^+ = G^+$).
- **Lesson 7.3 — Canonical (Minimal) Cover**
  - *Subtopics:* 3-step algorithm: (1) Singleton RHS decomposition, (2) Extraneous LHS attribute removal, (3) Redundant FD removal; Why order of checking can yield multiple valid minimal covers; Inclusion dependencies (AKTU Unit III).
- **Lesson 7.4 — Normal Forms: 1NF, 2NF, 3NF & BCNF**
  - *Subtopics:* 1NF (atomic domains, no repeating groups); 2NF (no partial dependency of non-prime attribute on proper subset of any candidate key); 3NF (for every non-trivial $X \to A$, either $X$ is a superkey OR $A$ is prime); BCNF (for every non-trivial $X \to A$, $X$ MUST be a superkey); Strict hierarchy ($\text{BCNF} \subset \text{3NF} \subset \text{2NF} \subset \text{1NF}$); Checking highest normal form on GATE schemas.
- **Lesson 7.5 — Decomposition Properties: Lossless Join & Dependency Preservation**
  - *Subtopics:* Spurious tuples in lossy decompositions; Binary lossless-join condition ($R_1 \cap R_2 \to R_1$ or $R_1 \cap R_2 \to R_2$); General $n$-way **Chase Algorithm** (tableau test); Dependency preservation test ($(F_1 \cup F_2 \cup \dots \cup F_k)^+ = F^+$) without computing full $F^+$.
- **Lesson 7.6 — 3NF Synthesis vs. BCNF Decomposition Trade-Offs**
  - *Subtopics:* Bernstein's 3NF Synthesis Algorithm (guaranteed lossless + dependency-preserving); BCNF Decomposition Algorithm (guaranteed lossless, may lose dependencies—classic `R(A,B,C)` with `AB → C, C → B` counterexample); Practical decision rule for production systems.
- **Lesson 7.7 — 4NF (MVDs), 5NF (Join Dependencies) & Strategic Denormalization**
  - *Subtopics:* Multivalued Dependencies ($X \twoheadrightarrow Y$) and 4NF; Join Dependencies (`JD`) and 5NF (Project-Join NF); Domain-Key Normal Form (DKNF); Intentional denormalization in OLAP/read-heavy systems (caching totals, historical price snapshots, materialized views) and maintaining consistency.

---

### Chapter 8 (Module 08): Storage Architecture, Pages & Buffer Management
*Tracks: Academic, GATE, Internals*

- **Lesson 8.1 — Storage Hierarchy, Disk/NVMe Physics & Page I/O**
  - *Subtopics:* Volatile (CPU L1/L2/L3, DRAM) vs. Non-Volatile (NVMe SSD, SATA SSD, HDD); Page abstraction (4 KB SQLite/OS, 8 KB PostgreSQL, 16 KB MySQL InnoDB); Sequential vs. Random I/O latency & throughput; Why DBMSs bypass OS page cache (`O_DIRECT`) or fight double buffering.
- **Lesson 8.2 — File Organizations & Blocking Factor Calculations**
  - *Subtopics:* Heap (unordered) files; Sorted (sequential) files; Clustered files; Spanned vs. Unspanned record organization; Blocking factor formula ($bfr = \lfloor B / R \rfloor$); Total blocks $b = \lceil N / bfr \rceil$; Binary search I/O ($\lceil \log_2 b \rceil$) vs. Linear scan I/O ($b/2$ avg, $b$ worst).
- **Lesson 8.3 — Slotted Pages, Tuple Headers, Alignment Padding & TOAST**
  - *Subtopics:* Fixed-length vs. Variable-length records; **Slotted Page layout** (page header, slot array growing downward, tuple payloads growing upward, free-space compaction); Record/Tuple ID (`RID = (page_id, slot_num)`, PostgreSQL `ctid`); NULL bitmaps; 8-byte `MAXALIGN` column padding optimization (why ordering `BIGINT` before `BOOL` saves disk space); Overflow / **TOAST** (The Oversized-Attribute Storage Technique) compression & out-of-line storage.
- **Lesson 8.4 — Buffer Pool Manager & Replacement Policies**
  - *Subtopics:* Buffer pool frames, Page Table (hash map `page_id → frame_id`), Pin count (`pin_count > 0` cannot be evicted), Dirty bit, Latching vs. Locking; Replacement policies: **LRU**, **Clock (Second-Chance)**, **MRU**, **LRU-K**, **2Q**; **Sequential Flooding** failure mode in LRU; Prefetching, Scan Sharing (synchronized scans), Buffer Pool Bypass.
- **Lesson 8.5 — Row-Oriented (NSM) vs. Column-Oriented (DSM) vs. Hybrid (PAX)**
  - *Subtopics:* N-ary Storage Model (NSM — fast point writes/full-tuple OLTP); Decomposition Storage Model (DSM — high compression, vectorized SIMD OLAP); Partition Attributes Across (PAX — Apache Parquet/ORC row groups); Compression techniques (Run-Length Encoding, Dictionary Encoding, Delta Encoding, Bit-Packing).

---

### Chapter 9 (Module 09): Indexing, B+ Trees, Hashing & LSM-Trees
*Tracks: Academic, GATE, Practical, Internals*

- **Lesson 9.1 — Index Fundamentals: Primary, Secondary, Clustering, Dense & Sparse**
  - *Subtopics:* Ordered vs. Hash indexes; Primary index (ordered on PK, sparse — 1 entry per data block); Clustering index (ordered on non-key field, sparse — 1 entry per distinct value); Secondary index (always dense — 1 entry per record); Multi-level indexes and logarithmic block I/O reduction.
- **Lesson 9.2 — B-Trees vs. B+ Trees: Internals, Fanout & Order Math**
  - *Subtopics:* Structural difference: B-tree stores record pointers in *both* internal and leaf nodes; B+ tree stores record pointers *only* in leaf nodes + doubly-linked leaf sibling pointers; Why higher internal fanout shrinks tree height (3–4 levels for 100M+ rows); GATE formulas:
    - B+ Tree internal order $p$: $p \cdot P_{\text{block}} + (p - 1) \cdot K \le B$
    - B+ Tree leaf order $p_{\text{leaf}}$: $p_{\text{leaf}} \cdot (K + P_{\text{record}}) + P_{\text{block}} \le B$
    - B-Tree node order $p$: $p \cdot P_{\text{block}} + (p - 1) \cdot (K + P_{\text{record}}) \le B$
- **Lesson 9.3 — B+ Tree Operations: Insert, Split, Delete, Merge & Bulk Loading**
  - *Subtopics:* Root-to-leaf search; Range scan via leaf sibling pointers; Leaf split (**copy-up** middle key) vs. Internal split (**push-up** middle key); Deletion underflow (sibling redistribution/borrowing vs. merging); Bottom-up Bulk Loading (sorting keys first for ~100% fill factor vs ~69% random insert fill); Lehman-Yao B-link trees & latch crabbing/coupling.
- **Lesson 9.4 — Static & Dynamic Hashing (Extendible & Linear Hashing)**
  - *Subtopics:* Static hash tables & overflow bucket chains; **Extendible Hashing** (directory of size $2^d$, global depth $d$, local depth $d_i$, bucket split with/without directory doubling); **Linear Hashing** (no directory, split pointer `next`, hash functions $h_i(k) = k \bmod (2^i N)$, progressive round-robin splitting); Why hash indexes fail range (`BETWEEN`) and prefix queries.
- **Lesson 9.5 — Production Indexing Strategies & Anti-Patterns**
  - *Subtopics:* **Composite Index Leftmost Prefix Rule**; **Equality → Range → Sort** column ordering; **Covering Indexes** (`INCLUDE` clause in PG 11+ enabling Index-Only Scans); **Partial (Filtered) Indexes** (`WHERE status = 'PENDING'`); **Expression / Functional Indexes** (`LOWER(email)`); Sargability (why `WHERE YEAR(dt) = 2026` kills index usage); Clustered (InnoDB PK) vs. Heap (PostgreSQL) secondary index lookup costs; Index write amplification & redundant index cleanup.
- **Lesson 9.6 — LSM-Trees, SSTables, Bloom Filters & Compaction**
  - *Subtopics:* Write-optimized storage (O'Neil 1996, RocksDB, Meta MyRocks, Cassandra, ScyllaDB); MemTable (skip list/red-black tree) + WAL → Immutable L0–Ln SSTables; **Bloom Filters** (probabilistic membership to skip negative SSTable reads); Tombstone deletions; **Size-Tiered Compaction** (write-optimized) vs. **Leveled Compaction** (read/space-optimized); The **RUM Conjecture** (Read, Update, Memory/Space amplification trade-off).
- **Lesson 9.7 — Specialized Indexes: Bitmap, Inverted, Spatial & Vector**
  - *Subtopics:* Bitmap indexes (low-cardinality OLAP columns, bitwise AND/OR); Inverted indexes & GIN (full-text search, JSONB, arrays); Spatial indexes (R-Trees, GiST, Geohash, Uber H3); Vector ANN indexes (Flat exact scan, IVF-Flat, HNSW hierarchical navigable small world graphs, Product Quantization).

---

### Chapter 10 (Module 10): Query Processing, Join Algorithms & Optimization
*Tracks: Academic, Practical, Internals*

- **Lesson 10.1 — Query Compilation Pipeline**
  - *Subtopics:* Lexical & syntactic parsing → AST; Semantic binding against System Catalog; Logical query plan (relational algebra tree); Query rewriting (view expansion, subquery decorrelation); Physical plan generation (operator algorithm selection).
- **Lesson 10.2 — External Merge Sort & Disk-Based Aggregation**
  - *Subtopics:* Two-way and $K$-way External Merge Sort with $M$ buffer pages; Pass 0 sorted runs ($\lceil b_R / M \rceil$) + $(M-1)$-way merge passes; Total I/O cost $2 b_R (1 + \lceil \log_{M-1}(\lceil b_R / M \rceil) \rceil)$; Sorting vs. Hashing for `GROUP BY` and `DISTINCT`.
- **Lesson 10.3 — Physical Join Algorithms & I/O Cost Formulas**
  - *Subtopics:* Simple Nested Loop Join ($b_R + |R| \cdot b_S$); **Block Nested Loop Join** ($b_R + \lceil \frac{b_R}{M-2} \rceil b_S$ — always put smaller table as outer!); **Index Nested Loop Join**; **Sort-Merge Join** (best when inputs are pre-sorted or output needs sorting); **Grace Hash Join** (partition + probe phases, $3(b_R + b_S)$ I/O, recursive partitioning for skew).
- **Lesson 10.4 — Query Execution Models**
  - *Subtopics:* **Volcano / Iterator Model** (`open()`, `next()`, `close()` — tuple-at-a-time, pipelining vs. pipeline breakers like Sort/Hash Build); **Materialization Model**; **Vectorized Execution** (batches of 1,024–2,048 column values utilizing CPU SIMD & cache locality — DuckDB, ClickHouse); **JIT Query Compilation** (LLVM codegen in PostgreSQL / Hyper).
- **Lesson 10.5 — Heuristic Optimization & Algebraic Equivalences**
  - *Subtopics:* Equivalence rules: Selection splitting/commutativity, **Predicate Pushdown** (push $\sigma$ below $\bowtie$), **Projection Pushdown** (push $\pi$ early to shrink tuple width), Join commutativity & associativity; Constant folding; Subquery unnesting.
- **Lesson 10.6 — Cost-Based Optimization, Statistics & Join Ordering**
  - *Subtopics:* Catalog statistics ($N_R$, $V(A, R)$ distinct values, min/max); **Equi-Width & Equi-Depth Histograms** + Most Common Values (MCV) lists; Selectivity estimation & independence assumption failures (correlated columns like `city` + `zip_code` solved by extended statistics); Left-deep vs. Bushy join trees; **System R** bottom-up dynamic programming vs. **Cascades** top-down memoized search.
- **Lesson 10.7 — Reading & Tuning Real Execution Plans (`EXPLAIN ANALYZE`)**
  - *Subtopics:* SQLite `EXPLAIN QUERY PLAN` vs. PostgreSQL `EXPLAIN (ANALYZE, BUFFERS, VERBOSE)` vs. MySQL `EXPLAIN FORMAT=TREE`; Diagnosing `Seq Scan` vs `Index Scan` vs `Bitmap Heap Scan` vs `Index-Only Scan`; Spotting 10×+ estimated-vs-actual row mismatches; `shared hit` vs `shared read` buffer diagnostics; Fixing non-sargable queries and stale stats (`ANALYZE`).

---

### Chapter 11 (Module 11): Transactions, ACID & Concurrency Control
*Tracks: Academic, GATE, AKTU Units IV–V, Practical, Internals*

- **Lesson 11.1 — Transactions, States & ACID Properties**
  - *Subtopics:* Transaction lifecycle states (`Active`, `Partially Committed`, `Committed`, `Failed`, `Aborted`, `Terminated`); Deep dive into **A**tomicity (all-or-nothing via WAL/Undo), **C**onsistency (application + DB invariants), **I**solation (serializability illusions), **D**urability (surviving crashes via `fsync` WAL).
- **Lesson 11.2 — Schedules, Conflict Serializability & View Serializability**
  - *Subtopics:* Serial vs. Concurrent schedules; Conflicting operations (same data item, different TXs, at least one Write: `RW`, `WR`, `WW`); Conflict equivalence; **Precedence (Serialization) Graph** acyclicity test & topological sort; **View Equivalence** (initial reads, updated reads, final writes); Blind writes (necessary condition for view-serializable but not conflict-serializable schedules); Counting total schedules & serial schedules (GATE combinatorics).
- **Lesson 11.3 — Recoverability Hierarchy**
  - *Subtopics:* Dirty read leading to **Irrecoverable** schedule; **Recoverable** schedule (commit order respects read-from order); Cascading rollback problem; **Cascadeless (ACA — Avoids Cascading Aborts)** (read only committed data); **Strict** schedule (neither read nor overwrite uncommitted data); Containment hierarchy ($\text{Strict} \subset \text{ACA} \subset \text{Recoverable}$).
- **Lesson 11.4 — Isolation Anomalies & ANSI SQL Levels vs. Reality**
  - *Subtopics:* ANSI SQL-92 levels (`READ UNCOMMITTED`, `READ COMMITTED`, `REPEATABLE READ`, `SERIALIZABLE`) and their 3 original phenomena (Dirty Read, Non-Repeatable Read, Phantom Read); **Berenson et al. (1995) Critique** & **Kleppmann's Hermitage** anomalies: **Dirty Write (`G0`)**, **Lost Update (`P4`)**, **Read Skew**, **Write Skew (`G2-item`)**, **Phantom (`G2`)**; Real engine mapping: PostgreSQL vs. MySQL InnoDB vs. Oracle vs. SQL Server.
- **Lesson 11.5 — Lock-Based Protocols: 2PL, Multigranularity & Gap/Next-Key Locks**
  - *Subtopics:* Shared (`S`) & Exclusive (`X`) locks + compatibility matrix; **Basic Two-Phase Locking (2PL)** (Growing & Shrinking phases — guarantees conflict serializability, does NOT prevent cascading aborts or deadlocks); **Strict 2PL** (hold `X` locks until commit/abort); **Rigorous 2PL** (hold all `S` & `X` locks until commit/abort); **Conservative 2PL** (deadlock-free); **Multigranularity Locking** (Gray 1975: `IS`, `IX`, `SIX` intent locks on DB → Table → Page → Row); **MySQL InnoDB Gap Locks & Next-Key Locks** preventing phantoms.
- **Lesson 11.6 — Deadlock Detection, Prevention & Recovery**
  - *Subtopics:* Necessary conditions for deadlock; **Wait-For Graph** cycle detection; Victim selection (minimum work lost, rollback count, starvation prevention); Timestamp-based deadlock prevention: **Wait-Die** (non-preemptive: older waits, younger dies) vs. **Wound-Wait** (preemptive: older wounds younger, younger waits); Lock timeouts (`lock_timeout`, `SELECT ... FOR UPDATE NOWAIT / SKIP LOCKED`).
- **Lesson 11.7 — Timestamp Ordering, Thomas Write Rule & Optimistic Concurrency Control (OCC)**
  - *Subtopics:* Basic Timestamp Ordering (`R-TS(X)`, `W-TS(X)` — deadlock-free, prone to starvation & cascading aborts); **Thomas Write Rule** (ignoring obsolete writes — allows view-serializable schedules not in conflict-serializable set); **Validation-Based Protocol / OCC** (Read → Validation → Write phases; ideal for low-contention read-heavy workloads); Application-level optimistic locking (`WHERE version = old_version`).
- **Lesson 11.8 — MVCC Deep Dive, Snapshot Isolation, SSI, Vacuum & HOT**
  - *Subtopics:* Core MVCC principle (readers never block writers, writers never block readers); Append-only heap MVCC (PostgreSQL `xmin`/`xmax`, `autovacuum`, bloat, XID wraparound, **HOT Heap-Only Tuples**, OrioleDB) vs. Undo-log MVCC (MySQL InnoDB rollback segments, Oracle Undo tablespace & Flashback); **Snapshot Isolation (SI)** & Write Skew; **Serializable Snapshot Isolation (SSI)** (SIREAD predicate locks + rw-antidependency dangerous-structure detection).

---

### Chapter 12 (Module 12): Crash Recovery & Write-Ahead Logging (WAL)
*Tracks: Academic, GATE, AKTU Unit IV, Internals*

- **Lesson 12.1 — Failure Taxonomy & Buffer Replacement Policies (Steal / Force)**
  - *Subtopics:* Transaction failures, System crashes (volatile RAM lost), Media/Disk failures; Buffer pool management matrix: **Steal vs. No-Steal** (determines if Undo is required) and **Force vs. No-Force** (determines if Redo is required); Why production DBMSs choose **Steal / No-Force** (maximum runtime performance, requires both Undo & Redo).
- **Lesson 12.2 — Write-Ahead Logging (WAL) & Log-Based Recovery**
  - *Subtopics:* Two golden WAL rules (flush log record before dirty data page; flush commit log record before reporting commit); Log Sequence Numbers (`LSN`), `pageLSN`, `flushedLSN`; Deferred Update (No-Undo/Redo) vs. Immediate Update (Undo/Redo); Physiological logging vs. Physical vs. Logical logging; Group Commit optimization.
- **Lesson 12.3 — Checkpointing & Log Truncation**
  - *Subtopics:* Why recovery cannot scan logs from the beginning of time; Stop-the-world (consistent) checkpoints vs. **Fuzzy Checkpoints** (`BEGIN_CHECKPOINT`, `END_CHECKPOINT` capturing active TXs and dirty pages without halting traffic); WAL recycling and archiving.
- **Lesson 12.4 — ARIES Recovery Algorithm (Mohan et al. 1992)**
  - *Subtopics:* Data structures: **Transaction Table (ATT)** (`lastLSN`, status) and **Dirty Page Table (DPT)** (`recLSN`); Three phases:
    1. **Analysis:** Scan forward from last checkpoint to rebuild ATT & DPT and find redo start (`min(recLSN)`).
    2. **Redo (Repeating History):** Replay *all* logged updates (even losers!) where `pageLSN < log.LSN`.
    3. **Undo:** Reverse-scan loser transactions via `prevLSN`, writing **Compensation Log Records (CLRs)** with `undoNextLSN` so crashes *during* recovery never repeat undone work.
- **Lesson 12.5 — Shadow Paging, Copy-on-Write & Point-in-Time Recovery (PITR)**
  - *Subtopics:* Shadow paging (LMDB/Btrfs Copy-on-Write B-trees, root pointer atomic swap, why fragmentation hurts high-concurrency OLTP); Physical base backups + continuous WAL archiving for **PITR**; RPO (Recovery Point Objective) vs. RTO (Recovery Time Objective).

---

### Chapter 13 (Module 13): Security, OLAP, Data Warehouses, NoSQL & Vector Databases
*Tracks: Practical, Academic, Internals*

- **Lesson 13.1 — Database Security, Access Control & SQL Injection Defense**
  - *Subtopics:* Authentication (SCRAM-SHA-256, mTLS, IAM); Discretionary Access Control (`GRANT`/`REVOKE`, `WITH GRANT OPTION`, cascading revokes); Role-Based Access Control (RBAC); **Row-Level Security (RLS)** for multi-tenant isolation; Encryption in transit (TLS) & at rest (TDE); **SQL Injection** anatomy & strict defense (parameterized queries / prepared statements).
- **Lesson 13.2 — OLTP vs. OLAP, Data Warehouses & Lakehouses**
  - *Subtopics:* Workload contrast (point lookups & ACID writes vs. massive multi-column scans); Dimensional modeling: **Star Schema** vs. **Snowflake Schema** (Fact & Dimension tables, Slowly Changing Dimensions Type 1/2/3); ETL vs. ELT; Modern columnar formats (**Apache Parquet**, **Apache Arrow**), embedded OLAP (**DuckDB**), and Open Table Formats (**Apache Iceberg**, **Delta Lake**).
- **Lesson 13.3 — NoSQL Taxonomy & Polyglot Persistence**
  - *Subtopics:* Why NoSQL emerged (schema flexibility, horizontal scale, specialized access patterns); **Key-Value Stores** (Redis, DynamoDB); **Document Stores** (MongoDB — embedding vs. referencing, BSON, sharding); **Wide-Column / Column-Family** (Cassandra, ScyllaDB — partition key + clustering key, Discord's `((channel_id, bucket), message_id)` design); **Graph Databases** (Neo4j, Meta TAO — index-free adjacency vs. recursive SQL).
- **Lesson 13.4 — Vector Databases & Hybrid Semantic Search**
  - *Subtopics:* Dense embeddings & similarity metrics (Cosine similarity, Euclidean $L_2$, Inner Product); Curse of dimensionality (why B+ trees fail on 1,536-dim vectors); Approximate Nearest Neighbor (ANN) algorithms: **IVF-Flat**, **HNSW** (Hierarchical Navigable Small World), **Product Quantization (PQ)**; Recall vs. Latency vs. RAM trade-offs; Native SQL hybrid search with **`pgvector`** (combining relational `WHERE` filters + vector distance).

---

### Chapter 14 (Module 14): Distributed Databases, Consensus & Modern Architectures
*Tracks: Practical, Internals, AKTU Unit IV*

- **Lesson 14.1 — Replication Topologies & Consistency Anomalies**
  - *Subtopics:* **Single-Leader (Primary-Replica)** replication (sync vs. async vs. semi-sync, failover & split-brain); Replication lag anomalies (**Read-Your-Own-Writes**, **Monotonic Reads**, **Consistent Prefix Reads**); **Multi-Leader** replication & write conflict resolution (LWW, CRDTs); **Leaderless** Dynamo-style replication (Quorums $W + R > N$, Sloppy Quorums, Hinted Handoff, Read Repair, Anti-Entropy Merkle Trees).
- **Lesson 14.2 — Partitioning, Sharding & Consistent Hashing**
  - *Subtopics:* Vertical vs. Horizontal partitioning; **Range Partitioning** (fast range scans, prone to temporal hotkeys) vs. **Hash Partitioning** (uniform spread, kills range scans); **Consistent Hashing with Virtual Nodes** (minimizing key movement on node add/remove); Local vs. Global secondary indexes in sharded DBs; Handling celebrity hotkeys (key salting).
- **Lesson 14.3 — CAP Theorem, PACELC & Distributed Consistency Models**
  - *Subtopics:* Brewer's CAP Theorem (Gilbert & Lynch proof: during partition `P`, choose `C` or `A`); **PACELC** (if Partition → Availability vs. Consistency; Else → Latency vs. Consistency); Consistency spectrum: **Strict Serializability / External Consistency** → **Linearizability** → **Sequential** → **Causal** → **Eventual Consistency**; Physical clocks (NTP drift), Lamport timestamps, Vector clocks, Hybrid Logical Clocks (HLC), and **Jepsen** black-box verification.
- **Lesson 14.4 — Distributed Transactions, Consensus & Microservice Patterns**
  - *Subtopics:* **Two-Phase Commit (2PC)** (Prepare & Commit phases, coordinator blocking failure); Consensus algorithms (**Paxos** & **Raft**: leader election, terms, log replication, safety); Why microservices avoid distributed 2PC: **Saga Pattern** (choreography vs. orchestration, compensating transactions), **Transactional Outbox** + **Change Data Capture (CDC / Debezium)**, and **Idempotency Keys** (Stripe pattern).
- **Lesson 14.5 — Modern Cloud-Native & HTAP Architectures**
  - *Subtopics:* **Separation of Compute and Storage**: Amazon Aurora ("log is the database"), Neon (serverless Postgres + Pageserver/Safekeepers), Snowflake; **Globally Distributed SQL (NewSQL)**: Google Spanner (Paxos + TrueTime commit wait), CockroachDB (Netflix's 100-cluster adoption), TiDB; **HTAP** (Hybrid Transactional/Analytical Processing); Case study synthesis (Meta TAO/MyRocks, Uber Docstore/CacheFront, Discord ScyllaDB).
- **Lesson 14.6 — Production Database Performance Engineering**
  - *Subtopics:* Connection pooling (PgBouncer transaction vs. session pooling); Caching patterns (Cache-Aside, Write-Through, Write-Behind, Cache Stampede / Request Coalescing); Zero-downtime schema migrations (Expand-and-Contract pattern, `CREATE INDEX CONCURRENTLY`); Observability (slow query logs, `pg_stat_statements`, lock-wait monitoring, saturation alerts).

---

## 4. Book, Course & Exam Syllabus Cross-Reference Matrix

Use this matrix when authoring or verifying any chapter to check exact source coverage across textbooks, universities, and exams:

| DBMS Universe Chapter | Silberschatz (7e) | Elmasri (7e) | Ramakrishnan (3e) | DDIA (2e, 2026) / Petrov | University Courses | Exam Alignment |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Ch. 01 Foundations** | Ch. 1 | Ch. 1–2 | Ch. 1 | DDIA Ch. 1–2 | CMU 15-445, NPTEL, AKTU | AKTU Unit I |
| **Ch. 02 ER & EER** | Ch. 6 | Ch. 3–4, 9 | Ch. 2 | — | Stanford CS145, NPTEL, AKTU | GATE Sec. 9, AKTU Unit I |
| **Ch. 03 Relational Model** | Ch. 2 | Ch. 5 | Ch. 3 | DDIA Ch. 2 | All UG Courses | GATE Sec. 9, AKTU Unit II |
| **Ch. 04 Rel. Algebra & Calc** | Ch. 2, 27 | Ch. 8 | Ch. 4 | — | CMU 15-445, NPTEL, AKTU | GATE Sec. 9 (High), AKTU Unit II |
| **Ch. 05 Core SQL** | Ch. 3–4 | Ch. 6–7 | Ch. 5 | — | All Courses, SQLBolt, pgexercises | GATE Sec. 9 (High), AKTU Unit II, `BCS551` |
| **Ch. 06 Advanced SQL** | Ch. 4–5 | Ch. 7, 10 | Ch. 5 | — | CMU 15-445, Stanford CS145 | AKTU Unit II, `BCS551` |
| **Ch. 07 Normalization** | Ch. 7 | Ch. 14–15 | Ch. 19 | — | IIT/NPTEL, Berkeley CS186, AKTU | GATE Sec. 9 (High), AKTU Unit III |
| **Ch. 08 Storage & Buffers** | Ch. 12–13 | Ch. 16 | Ch. 9 | Petrov Ch. 1, 3, 5 | CMU 15-445, MIT 6.5830, CS186 | GATE Sec. 9 (Block math) |
| **Ch. 09 Indexing & LSM** | Ch. 14 | Ch. 17 | Ch. 8, 10–11 | DDIA Ch. 3; Petrov Ch. 2, 4, 7 | CMU 15-445, MIT 6.5830, CS186 | GATE Sec. 9 (High: B/B+ Tree) |
| **Ch. 10 Query Processing** | Ch. 15–16 | Ch. 18–19 | Ch. 12–15 | — | CMU 15-445, MIT 6.5830, CS186 | Practical / Internals |
| **Ch. 11 Transactions & CC** | Ch. 17–18 | Ch. 20–21 | Ch. 16–17 | DDIA Ch. 7–8; Petrov Ch. 5 | CMU 15-445, MIT 6.5830, AKTU | GATE Sec. 9 (High), AKTU Units IV–V |
| **Ch. 12 Crash Recovery** | Ch. 19 | Ch. 22 | Ch. 18 | Petrov Ch. 5–6 | CMU 15-445, MIT 6.5830, AKTU | AKTU Unit IV, Internals |
| **Ch. 13 Security, OLAP, NoSQL, Vector** | Ch. 9, 10, 11 | Ch. 24, 29, 30 | Ch. 21, 25 | DDIA Ch. 2–3 | MIT 6.5830 (2026), Stanford CS245 | Practical / Modern Systems |
| **Ch. 14 Distributed & Cloud DBs** | Ch. 20–23 | Ch. 23 | Ch. 22 | DDIA Ch. 5–9; Petrov Ch. 8–14 | MIT 6.5830, CMU 15-721, AKTU | AKTU Unit IV (Intro), Practical/Internals |

---

## 5. Consolidated Content Research Bibliography (Direct Verified Links)

- **Universities & Exams:** [CMU 15-445 (Fall 2025)](https://www.youtube.com/watch?v=7NPIENPr-zk) · [CMU 15-721](https://15721.courses.cs.cmu.edu/spring2023/syllabus.html) · [MIT 6.5830 (Spring 2026)](https://dsg.csail.mit.edu/6.5830/syllabus.php) · [UC Berkeley CS 186](https://cs186berkeley.net/) · [Stanford CS 145](https://cs145-fa20.github.io/) · [Stanford CS 245](https://cs245.stanford.edu/) · [NPTEL IIT KGP](https://nptel.ac.in/courses/106105175) · [NPTEL IIT Madras](https://nptel.ac.in/courses/106106220) · [AKTU BCS501 PDF Mirror](https://gnindia.dronacharya.info/Downloads/Syllabus/B-Tech-CSE-Syllabus-3rd-Year-2024-25-26112024.pdf) · [AKTU BCS551 Lab](https://studybae.in/aktu/b-tech-cse/semester-5/bcs551-database-management-system-lab) · [GATE 2026 CS Syllabus PDF](https://gate2026.iitg.ac.in/doc/GATE2026_Syllabus/CS_2026_Syllabus.pdf)
- **Books & Landmark Papers:** [DDIA 2nd Ed. (2026)](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/) · [Database Internals](https://www.oreilly.com/library/view/database-internals/9781492040330/) · [Elmasri 7e](https://www.pearson.com/store/p/fundamentals-of-database-systems/P200000003546/9780133970777) · [Ramakrishnan 3e](https://pages.cs.wisc.edu/~dbbook/) · [Architecture of a DB System (2007)](https://db.cs.berkeley.edu/papers/fntdb07-architecture.pdf) · [Codd (1970)](https://www.engineering.upenn.edu/~zives/03f/cis550/codd.pdf) · [Berkeley Red Book Bib](https://redbook.cs.berkeley.edu/bib1.html) · [Amazon Dynamo (2007)](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf) · [Google Spanner (2012)](https://www.usenix.org/system/files/conference/osdi12/osdi12-final-16.pdf) · [Amazon Aurora (2017)](https://pages.cs.wisc.edu/~yxy/cs764-f20/papers/aurora-sigmod-17.pdf)
- **Official DBMS Docs:** [PostgreSQL 19.0](https://www.postgresql.org/docs/current/index.html) · [MySQL 8.4 LTS](https://downloads.mysql.com/docs/refman-8.4-en.pdf) · [SQLite 3](https://www.sqlite.org/docs.html) · [Oracle 21c](https://docs.oracle.com/en/database/oracle/oracle-database/21/cncpt/introduction-to-oracle-database.html) · [MongoDB](https://www.mongodb.com/legal/licensing/community-edition) · [SQL Server 2025](https://learn.microsoft.com/en-us/sql/?view=sql-server-ver17)
- **Engineering Blogs:** [Meta TAO](https://files.usenix.org/s3fs-public/cdn/atc13-bronson.pdf) · [Meta MyRocks](https://engineering.fb.com/2016/08/31/core-infra/myrocks-a-space-and-write-optimized-mysql-database/) · [Uber Docstore](https://www.uber.com/in/en/blog/how-uber-serves-over-40-million-reads-per-second-using-an-integrated-cache/) · [Netflix Active-Active](https://netflixtechblog.com/active-active-for-multi-regional-resiliency-c47719f6685b) · [Netflix CockroachDB](https://www.cockroachlabs.com/blog/persistence-as-a-service-at-netflix/) · [Discord ScyllaDB](https://discord.com/blog/how-discord-stores-trillions-of-messages) · [Stripe Ledger](https://stripe.com/blog/ledger-stripe-system-for-tracking-and-validating-money-movement) · [Square Books](https://developer.squareup.com/blog/books-an-immutable-double-entry-accounting-database-service/)
- **Interactive Platforms & Forums:** [RelaX](https://github.com/dbis-uibk/relax) · [CMU BusTub](https://github.com/cmu-db/bustub) · [Hermitage](https://github.com/ept/hermitage) · [Jepsen](https://github.com/jepsen-io/jepsen) · [Use The Index, Luke](https://use-the-index-luke.com/) · [PlanetScale B-Trees](https://planetscale.com/blog/btrees-and-database-indexes) · [pgexercises](https://pgexercises.com) · [SQLBolt](https://sqlbolt.com/) · [DBA.SE Composite Index](https://dba.stackexchange.com/questions/27481/is-a-composite-index-also-good-for-queries-on-the-first-field) · [DBA.SE Index Ordering](https://dba.stackexchange.com/questions/160649/composite-indexes-most-selective-column-first) · [SO Keyset Pagination](https://stackoverflow.com/questions/64284579/keyset-pagination-with-null-values) · [HN Postgres Internals (Nov 2026)](https://news.ycombinator.com/item?id=50358702)
