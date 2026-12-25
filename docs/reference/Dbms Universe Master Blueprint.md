# DBMS Universe — Comprehensive Research & Master Website Blueprint

**Document Type:** Master Research, Curriculum, UX & Engineering Architecture Specification  
**Version:** 1.0 (Production Handoff Blueprint)  
**Research Baseline Date:** December 2026  
**Target Artifact:** `DBMS_UNIVERSE_MASTER_BLUEPRINT.md`  
**Audience:** Senior Engineers, Educational Architects, Curriculum Authors, UI/UX Designers, and Autonomous Coding Agents

---

## 1. Product Vision & Educational Philosophy

### 1.1 Product Vision

**DBMS Universe** is designed to be the definitive, open-source, offline-capable learning platform for Database Management Systems: **the Wikipedia of DBMS combined with an interactive textbook, a virtual database internals laboratory, an examination preparation center (GATE CS & university exams), and a practical database engineering academy.**

Existing learning resources suffer from a structural fragmentation:
- **Academic courses & textbooks** (CMU 15-445, MIT 6.5830, Silberschatz, Elmasri) deliver deep rigor on storage engines, B+ trees, normalization, and ARIES recovery, but remain static and disconnected from live browser experimentation.
- **Interactive SQL sites** (SQLBolt, pgexercises, LeetCode DB, DataLemur) teach query syntax and interview puzzles well, but treat the database engine as an opaque black box—omitting storage pages, index fanout, query optimization, MVCC, lock contention, and distributed consensus.
- **Standalone visualizers** (RelaX, USFCA B+ Tree, PlanetScale blog posts) illuminate isolated mechanisms brilliantly, yet lack a unified curriculum, real SQL execution, mastery tracking, or exam rigor.

DBMS Universe unifies all four worlds under one coherent architecture where a learner can read a first-principles explanation, manipulate an inline B+ tree or transaction schedule, execute real SQL in a browser-native WASM engine, inspect the query plan, trace a production engineering post-mortem, and test mastery with exam-grade numerical and debugging problems—all offline-first and zero-install.

### 1.2 Four Integrated Learning Tracks

Every lesson, lab, and question is tagged across four explicit tracks so beginners, university students, GATE aspirants, and working engineers follow tailored paths through the same knowledge graph:

| Track Code | Target Learner | Primary Focus | Signature Outcomes |
| :--- | :--- | :--- | :--- |
| **`ACADEMIC`** | CS Undergraduates (IIT, MIT, CMU, Berkeley, Stanford, AKTU) | Formal models, ER/EER, relational algebra/calculus, normalization proofs, storage/indexing theory, ACID, serializability | Master university coursework and formal proofs with intuitive mental models |
| **`EXAM_GATE`** | GATE CS & University Exam Candidates (e.g., AKTU BCS501) | High-yield numericals (B/B+ tree order & height, disk I/O blocks, FD closure, canonical cover, 3NF/BCNF, conflict/view serializability, SQL edge cases) | Solve timed GATE-style MCQs, MSQs, and NATs with zero conceptual traps |
| **`PRACTICAL`** | Software & Backend Engineers, Interview Candidates | Production SQL (CTEs, window functions, JSONB), schema modeling, composite index design, `EXPLAIN ANALYZE`, lock contention, MVCC vacuuming, migrations | Design scalable schemas, debug slow queries, and avoid production outages |
| **`INTERNALS`** | Systems Engineers & Graduate Students | Slotted pages, buffer pools (LRU-K), LSM-trees, Volcano/vectorized execution, Cascades optimization, ARIES WAL, SSI, Paxos/Raft, Spanner/Aurora internals | Understand and build database storage, query, and distributed engines |

### 1.3 First-Principles Educational Philosophy (The 10-Question Lens)

DBMS Universe explicitly rejects the traditional "definition → syntax → toy example" textbook formula. Every concept must be researched, authored, and reviewed against a **10-Question First-Principles Framework**:

1. **What problem existed before this concept?** (e.g., before relational databases, hierarchical/network pointers broke whenever physical storage moved.)
2. **Why was it invented?** (The exact mathematical, hardware, or economic pressure that drove it.)
3. **How did earlier approaches fail?** (Concrete failure scenarios—e.g., flat files causing update anomalies, hash indexes failing range scans, ANSI SQL-92 missing write skew.)
4. **How does it work internally?** (Data structures, algorithms, memory/disk layouts, and step-by-step mechanics.)
5. **Where is it used in real applications?** (Verified production architectures and realistic domain systems.)
6. **Why is this approach selected over alternatives?** (Explicit decision matrices and hardware/workload thresholds.)
7. **What happens when it is implemented or used incorrectly?** (Deadlocks, table bloat, N+1 queries, non-lossless decompositions, silent overselling.)
8. **What are its limitations and trade-offs?** (Write amplification in LSM-trees vs B+ trees, BCNF dependency loss, CAP/PACELC latency costs.)
9. **When should developers avoid using it?** (Explicit "Do Not Use When" callouts—e.g., avoiding indexes on low-selectivity columns or high-churn small tables.)
10. **How does it connect to previously learned concepts?** (Explicit prerequisite links and forward pointers across the Curriculum Atlas.)

### 1.4 "Miniature Interactive Book" Pedagogy & Anti-Template Variety

Each lesson is structured as a self-contained **miniature interactive book** (3–6 focused, paginated or clearly sectioned chapters) rather than an endless wall of definitions. To prevent mechanical repetition, authors rotate among **five distinct lesson archetypes** chosen to fit the topic:

1. **The Engineering Investigation** (e.g., *Why is this checkout query taking 14 seconds?*): Opens with a broken production symptom → learner runs `EXPLAIN` → uncovers missing composite index / leftmost prefix violation → derives B+ tree scan math → fixes and benchmarks.
2. **The Construction Lab** (e.g., *Build a B+ Tree from scratch*): Starts with a single unsorted disk page → learner inserts keys until overflow → discovers page splits, separator keys, and leaf sibling pointers interactively.
3. **The Incident Post-Mortem** (e.g., *How two passengers booked Seat 12A*): Replays a real-time concurrent execution trace → learner steps through interleaved reads/writes → identifies the lost update / write skew → applies locking, constraints, or `SERIALIZABLE` isolation.
4. **The Visual Proof & Calculus Workshop** (e.g., *Armstrong's Axioms & Lossless Decomposition*): Interactive derivation where learners test counterexamples (breaking dependency preservation in BCNF) before formalizing the theorem.
5. **The Architecture Duel** (e.g., *B+ Trees vs LSM-Trees* or *PostgreSQL vs MySQL MVCC*): Side-by-side workload simulator where learners toggle read-heavy vs write-heavy sliders and observe I/O, space, and write amplification flip the winner.

### 1.5 Provenance & Epistemic Integrity Standard

Every factual claim, architectural diagram, and case study on DBMS Universe carries an explicit provenance badge so learners never confuse real-world engineering facts with simplified teaching models:

- **`[VERIFIED FACT]`**: Cross-verified against official DBMS documentation, peer-reviewed papers, or primary university/exam syllabi.
- **`[DOCUMENTED ARCHITECTURE]`**: Grounded in official engineering blogs or published systems papers (e.g., Google Spanner OSDI 2012, Discord ScyllaDB blog 2023, Meta MyRocks blog 2016).
- **`[PEDAGOGICAL SIMULATION]`**: Simplified browser-side model designed to expose internal mechanics clearly (e.g., 4-key B+ tree pages, deterministic 2-transaction lock interleaver).
- **`[FICTIONAL CASE STUDY — ATLASMART]`**: Part of the evolving narrative application (*AtlasMart*) invented specifically to connect concepts across the curriculum.

---

## 2. Complete Curriculum & Prerequisite Map

### 2.1 Curriculum Architecture & Source Alignment

The curriculum synthesizes and cross-verifies:
- **CMU 15-445/645** (Intro to Database Systems) & **15-721** (Advanced Database Systems)
- **MIT 6.5830 / 6.5831** (Database Systems, Spring 2026)
- **UC Berkeley CS 186** (Spring/Fall 2026) & **Stanford CS 145 / CS 245**
- **IIT Kharagpur / IIT Madras NPTEL DBMS** (Prof. Partha Pratim Das, Prof. P. Sreenivasa Kumar)
- **AKTU B.Tech CSE DBMS** (`BCS501` / `KCS501`, Units I–V)
- **GATE CS Section 9 (Databases)** official 2025/2026 syllabus (~5–7 marks weightage)
- **Modern Systems Engineering** (*Designing Data-Intensive Applications* 2nd ed. 2026, *Database Internals*, PostgreSQL 19, MySQL 8.4 LTS, SQLite 3, MongoDB, DuckDB)

### 2.2 Master Prerequisite Dependency Graph (DAG)

```mermaid
flowchart TD
    M01["M01: Foundations & Data Independence"]
    M02["M02: Conceptual Modeling (ER & EER)"]
    M03["M03: Relational Model & Integrity Constraints"]
    M04["M04: Relational Algebra & Calculus"]
    M05["M05: Core SQL & Query Composition"]
    M06["M06: Advanced SQL, Views, Windows & Triggers"]
    M07["M07: Functional Dependencies & Normalization"]
    M08["M08: Storage Internals, Pages & Buffer Pools"]
    M09["M09: Indexing, B+ Trees, Hashing & LSM-Trees"]
    M10["M10: Query Processing, Joins & Optimization"]
    M11["M11: Transactions, ACID & Concurrency Control"]
    M12["M12: Crash Recovery, WAL & ARIES"]
    M13["M13: Security, OLAP, NoSQL & Vector DBs"]
    M14["M14: Distributed DBs, Consensus & Modern Architectures"]

    M01 --> M02
    M01 --> M03
    M02 --> M03
    M03 --> M04
    M03 --> M05
    M04 --> M05
    M05 --> M06
    M03 --> M07
    M04 --> M07
    M01 --> M08
    M08 --> M09
    M04 --> M10
    M05 --> M10
    M09 --> M10
    M05 --> M11
    M08 --> M11
    M11 --> M12
    M08 --> M12
    M06 --> M13
    M09 --> M13
    M10 --> M13
    M11 --> M14
    M12 --> M14
    M13 --> M14
```

### 2.3 Independently Discovered Advanced & Missing Topics Integrated

Beyond standard textbook checklists, research across CMU 15-445, MIT 6.5830 (2026), DDIA 2nd ed. (2026), and production engineering blogs surfaced critical topics frequently missing from traditional Indian/global undergrad courses. All are integrated into the roadmap:
- **Storage & Hardware Reality:** Slotted page anatomy, tuple headers, TOAST/overflow pages, PostgreSQL Heap-Only Tuples (HOT), Autovacuum & Transaction ID (XID) wraparound, sequential flooding in LRU buffer pools (and why LRU-K / Clock wins).
- **Write-Optimized Engines:** LSM-Trees, MemTables, SSTables, Bloom filters, Size-Tiered vs Leveled Compaction, Read/Write/Space Amplification (RUM Conjecture).
- **Modern Query Execution:** Volcano iterator model vs Materialization vs Vectorized (SIMD) execution (DuckDB/ClickHouse), Grace Hash Join, External Merge Sort, Histogram cardinality estimation, and System R vs Cascades optimizers.
- **Real-World Isolation Gaps:** Berenson et al. (1995) critique of ANSI SQL-92, Kleppmann's Hermitage anomaly matrix, Write Skew under Snapshot Isolation, Serializable Snapshot Isolation (SSI), Gap/Next-Key locks in InnoDB, and Optimistic Concurrency Control (OCC).
- **Distributed & Cloud-Native Systems:** Raft/Paxos consensus, TrueTime & external consistency (Spanner), separation of compute & storage ("log is the database" in Aurora/Neon), Saga & Transactional Outbox patterns, Change Data Capture (CDC), Columnar Lakehouses (Parquet/Iceberg), and Vector ANN indexing (HNSW, IVF-Flat, Product Quantization).

---

## 3. Detailed Chapter & Lesson Architecture

The platform is organized into **14 Modules containing 76 Lessons**. Each lesson has a stable slug (`m01-l01`), prerequisites, track tags, archetype, *AtlasMart* narrative thread, and linked interactive labs.

### Module 01: Foundations, History & Database Architecture
- **Prerequisites:** None | **Tracks:** `ACADEMIC`, `EXAM_GATE`, `PRACTICAL`
- **AtlasMart Arc:** AtlasMart launches as a small neighborhood bookstore tracking orders in CSV spreadsheets—until concurrent edits, duplicate customer addresses, and a laptop crash corrupt inventory.
- **Lessons:**
  - `m01-l01`: *Why Databases Exist: File Systems vs. DBMS* (Archetype: Incident Post-Mortem)
  - `m01-l02`: *A Brief History of Data Models: Hierarchical, Network, Relational & Beyond* (Codd 1970)
  - `m01-l03`: *Three-Schema Architecture & Logical/Physical Data Independence* (ANSI-SPARC)
  - `m01-l04`: *Anatomy of a Modern DBMS: From SQL Text to Disk Bytes* (Interactive Architecture Explorer)
  - `m01-l05`: *Database Users, Languages (DDL, DML, DCL, TCL) & Client-Server Mechanics*

### Module 02: Conceptual Data Modeling (ER & EER)
- **Prerequisites:** `M01` | **Tracks:** `ACADEMIC`, `EXAM_GATE`, `PRACTICAL`
- **AtlasMart Arc:** Designing AtlasMart's first formal domain model for Customers, Sellers, Products, Warehouses, and Shipments.
- **Lessons:**
  - `m02-l01`: *Entities, Attributes (Composite, Multivalued, Derived) & Keys* (Peter Chen 1976)
  - `m02-l02`: *Relationships, Cardinality Ratios & Participation Constraints*
  - `m02-l03`: *Weak Entities, Identifying Relationships & Recursive/Ternary Relationships*
  - `m02-l04`: *Enhanced ER (EER): Specialization, Generalization, Aggregation & Inheritance*
  - `m02-l05`: *Systematic ER/EER-to-Relational Schema Mapping & Minimum Table Counting* (GATE high-yield)

### Module 03: The Relational Model & Integrity Constraints
- **Prerequisites:** `M01`, `M02` | **Tracks:** `ACADEMIC`, `EXAM_GATE`, `PRACTICAL`
- **AtlasMart Arc:** Preventing negative stock counts, orphan order lines, and duplicate SKUs using database-enforced invariants.
- **Lessons:**
  - `m03-l01`: *Relations, Tuples, Domains, Schemas & Null Semantics (Three-Valued Logic)*
  - `m03-l02`: *Superkeys, Candidate Keys, Primary Keys, Alternate & Surrogate Keys (BIGINT vs UUID)*
  - `m03-l03`: *Integrity Constraints: Domain, Entity, Referential Integrity & Cascading Actions*
  - `m03-l04`: *Codd's 12 Rules & Relational Completeness*

### Module 04: Relational Algebra & Relational Calculus
- **Prerequisites:** `M03` | **Tracks:** `ACADEMIC`, `EXAM_GATE`
- **AtlasMart Arc:** Expressing complex catalog and seller-coverage queries ("find suppliers who stock *every* essential item") mathematically before translating to SQL.
- **Lessons:**
  - `m04-l01`: *Core Unary & Set Operators: Selection ($\sigma$), Projection ($\pi$), Union, Difference, Cartesian Product*
  - `m04-l02`: *Joins in Relational Algebra: Theta, Equi, Natural, Semi, Anti & Outer Joins*
  - `m04-l03`: *Relational Division ($\div$), Renaming ($\rho$), Generalized Projection & Aggregation*
  - `m04-l04`: *Tuple Relational Calculus (TRC) & Domain Relational Calculus (DRC)*
  - `m04-l05`: *Safe Expressions, Equivalence of Algebra & Calculus & Translating RA ↔ SQL* (GATE high-yield)

### Module 05: Core SQL & Query Composition
- **Prerequisites:** `M03`, `M04` | **Tracks:** `ACADEMIC`, `EXAM_GATE`, `PRACTICAL`
- **AtlasMart Arc:** Building AtlasMart's live order dashboard, revenue rollups, and customer retention reports in the browser SQL Playground.
- **Lessons:**
  - `m05-l01`: *SQL Execution Order: Why `WHERE` Runs Before `SELECT` and `HAVING`*
  - `m05-l02`: *DDL, Constraints & Safe Schema Evolution (`CREATE`, `ALTER`, `DROP`, `CHECK`)*
  - `m05-l03`: *Filtering, Pattern Matching, `NULL` Traps (`IS NULL`, `COALESCE`, `NOT IN` pitfall)*
  - `m05-l04`: *Visual Joins Mastery: Inner, Left, Right, Full, Self & Cross Joins*
  - `m05-l05`: *Grouping, Aggregation (`GROUP BY`, `HAVING`, `ROLLUP`/`CUBE`) & Set Operations (`UNION`, `INTERSECT`, `EXCEPT`)*
  - `m05-l06`: *Subqueries: Scalar, Row, Table, Correlated Subqueries & `EXISTS` vs `IN`*

### Module 06: Advanced SQL, Views, Window Functions & Programmability
- **Prerequisites:** `M05` | **Tracks:** `PRACTICAL`, `ACADEMIC`
- **AtlasMart Arc:** Computing 7-day rolling revenue, seller leaderboards, hierarchical category trees, and automatic audit logs.
- **Lessons:**
  - `m06-l01`: *Views, Updatable Views & Materialized Views (Refresh Trade-offs)*
  - `m06-l02`: *Common Table Expressions (CTEs) & Recursive CTEs for Hierarchies and Graphs*
  - `m06-l03`: *Window Functions Deep Dive: `OVER`, `PARTITION BY`, Frame Clauses (`ROWS` vs `RANGE`), Ranking & `LAG`/`LEAD`*
  - `m06-l04`: *Stored Procedures, User-Defined Functions & Triggers (When to Use vs Avoid)*
  - `m06-l05`: *Semi-Structured Data in SQL: JSON/JSONB, Arrays & Temporal Queries*

### Module 07: Functional Dependencies & Normalization Theory
- **Prerequisites:** `M03`, `M04` | **Tracks:** `ACADEMIC`, `EXAM_GATE`, `PRACTICAL`
- **AtlasMart Arc:** Fixing AtlasMart's bloated `OrderDenormalized` table that suffered insertion, update, and deletion anomalies during a tax-rate change.
- **Lessons:**
  - `m07-l01`: *Update Anomalies & Functional Dependencies (FDs)*
  - `m07-l02`: *Armstrong's Axioms, Attribute Closure ($X^+$), Candidate Key Finding & Equivalence of FD Sets*
  - `m07-l03`: *Minimal / Canonical Cover & Extraneous Attribute Elimination*
  - `m07-l04`: *Normal Forms: 1NF, 2NF, 3NF & Boyce-Codd Normal Form (BCNF)*
  - `m07-l05`: *Decomposition Properties: Lossless Join (Chase Algorithm) & Dependency Preservation*
  - `m07-l06`: *3NF Synthesis vs BCNF Decomposition Trade-Offs* (GATE + Practical)
  - `m07-l07`: *Multivalued Dependencies (4NF), Join Dependencies (5NF) & Strategic Denormalization*

### Module 08: Storage Architecture, Pages & Buffer Management
- **Prerequisites:** `M01` | **Tracks:** `ACADEMIC`, `EXAM_GATE`, `INTERNALS`
- **AtlasMart Arc:** AtlasMart's database outgrows RAM; understanding why random disk reads destroy latency and how the buffer pool keeps hot products fast.
- **Lessons:**
  - `m08-l01`: *Storage Hierarchy: SSDs, NVMe, HDDs, Page I/O & Sequential vs Random Access*
  - `m08-l02`: *File Organizations: Heap Files, Sorted Files, Clustered Files & Blocking Factor Calculations*
  - `m08-l03`: *Slotted Page Architecture, Variable-Length Records, Tuple Headers & Overflow/TOAST Pages*
  - `m08-l04`: *Buffer Pool Manager: Page Table, Pin Counts, Dirty Flags & Replacement Policies (LRU, Clock, LRU-K, Sequential Flooding)*
  - `m08-l05`: *Row-Oriented (NSM) vs Column-Oriented (DSM) vs Hybrid (PAX) Storage Layouts*

### Module 09: Indexing, B+ Trees, Hashing & LSM-Trees
- **Prerequisites:** `M08` | **Tracks:** `ACADEMIC`, `EXAM_GATE`, `PRACTICAL`, `INTERNALS`
- **AtlasMart Arc:** Cutting AtlasMart's product search from 14 seconds to 3 milliseconds—and discovering why adding 12 indexes slowed checkout writes to a crawl.
- **Lessons:**
  - `m09-l01`: *Primary, Secondary, Clustering, Dense & Sparse Indexes (Block I/O Math)*
  - `m09-l02`: *B-Trees vs B+ Trees: Internal Structure, Fanout, Order & Height Calculations*
  - `m09-l03`: *B+ Tree Operations: Insertion, Splitting, Deletion, Merging, Redistribution & Bulk Loading*
  - `m09-l04`: *Static & Dynamic Hashing: Extendible Hashing, Linear Hashing & Collision Handling*
  - `m09-l05`: *Production Indexing: Composite Indexes (Leftmost Prefix & Equality-Range-Sort), Covering Indexes, Partial & Expression Indexes*
  - `m09-l06`: *LSM-Trees, MemTables, SSTables, Bloom Filters & Compaction (RocksDB / MyRocks / Cassandra)*
  - `m09-l07`: *Specialized Indexes: Bitmap, Inverted (Full-Text), Spatial (R-Tree/GiST) & Vector (HNSW/IVF)*

### Module 10: Query Processing, Join Algorithms & Optimization
- **Prerequisites:** `M04`, `M05`, `M09` | **Tracks:** `ACADEMIC`, `PRACTICAL`, `INTERNALS`
- **AtlasMart Arc:** Why adding a seemingly harmless `OR` or function wrapper (`YEAR(created_at) = 2026`) made the optimizer abandon an index and trigger a full table scan.
- **Lessons:**
  - `m10-l01`: *Query Compilation Pipeline: Parsing, Binding, Logical Rewriting & Physical Plan Generation*
  - `m10-l02`: *External Merge Sort & Disk-Based Aggregation Algorithms*
  - `m10-l03`: *Join Execution Algorithms: Nested Loop, Block Nested Loop, Index Nested Loop, Sort-Merge & Grace Hash Join*
  - `m10-l04`: *Execution Models: Volcano Iterator vs Materialization vs Vectorized (SIMD) Execution*
  - `m10-l05`: *Heuristic Optimization (Predicate Pushdown, Projection Pushdown) & Algebraic Equivalences*
  - `m10-l06`: *Cost-Based Optimization: Catalog Statistics, Histograms, Selectivity, Join Ordering (System R vs Cascades)*
  - `m10-l07`: *Reading & Tuning Real Execution Plans (`EXPLAIN` / `EXPLAIN ANALYZE` in PostgreSQL & SQLite)*

### Module 11: Transactions, ACID & Concurrency Control
- **Prerequisites:** `M05`, `M08` | **Tracks:** `ACADEMIC`, `EXAM_GATE`, `PRACTICAL`, `INTERNALS`
- **AtlasMart Arc:** A flash sale launches at midnight: two buyers grab the last laptop simultaneously, and a reporting query reads half-committed order totals.
- **Lessons:**
  - `m11-l01`: *Transactions, States & ACID Properties: What Each Guarantee Really Means*
  - `m11-l02`: *Schedules, Conflict Serializability, Precedence Graphs & View Serializability* (GATE high-yield)
  - `m11-l03`: *Recoverability: Recoverable, Cascadeless (ACA) & Strict Schedules*
  - `m11-l04`: *Isolation Anomalies & ANSI SQL Levels vs Reality (Berenson 1995 & Hermitage: Lost Update & Write Skew)*
  - `m11-l05`: *Lock-Based Protocols: 2PL, Strict/Rigorous 2PL, Intent Locks (`IS`/`IX`/`SIX`) & Gap/Next-Key Locks*
  - `m11-l06`: *Deadlock Handling: Wait-For Graphs, Wait-Die, Wound-Wait & Lock Timeouts*
  - `m11-l07`: *Timestamp Ordering, Thomas Write Rule & Optimistic Concurrency Control (OCC)*
  - `m11-l08`: *MVCC Deep Dive: Snapshot Isolation, Serializable Snapshot Isolation (SSI), PostgreSQL Vacuum & HOT Updates*

### Module 12: Crash Recovery & Write-Ahead Logging (WAL)
- **Prerequisites:** `M08`, `M11` | **Tracks:** `ACADEMIC`, `EXAM_GATE`, `INTERNALS`
- **AtlasMart Arc:** A datacenter power cut hits mid-checkout while half the modified pages are still only in RAM. How does AtlasMart restart with zero lost payments?
- **Lessons:**
  - `m12-l01`: *Failure Taxonomy (Transaction, System Crash, Media Failure) & Buffer Policy Matrix (Steal/No-Steal, Force/No-Force)*
  - `m12-l02`: *Write-Ahead Logging (WAL), Log Sequence Numbers (LSNs) & Deferred vs Immediate Update*
  - `m12-l03`: *Checkpointing: Consistent vs Fuzzy Checkpoints & Log Truncation*
  - `m12-l04`: *ARIES Recovery Algorithm: Analysis, Redo (Repeating History), Undo & Compensation Log Records (CLRs)*
  - `m12-l05`: *Shadow Paging, Copy-on-Write (LMDB/Btrfs) & Backup / Point-in-Time Recovery (PITR)*

### Module 13: Security, OLAP, Data Warehouses, NoSQL & Vector Databases
- **Prerequisites:** `M06`, `M09`, `M10` | **Tracks:** `PRACTICAL`, `ACADEMIC`, `INTERNALS`
- **AtlasMart Arc:** AtlasMart adds an executive analytics warehouse, AI semantic product search, a social review graph, and strict multi-tenant access controls.
- **Lessons:**
  - `m13-l01`: *Database Security: RBAC, Row-Level Security (RLS), Encryption at Rest/Transit & SQL Injection Defense*
  - `m13-l02`: *OLTP vs OLAP Workloads, Star/Snowflake Schemas, Data Warehouses & Lakehouses (Parquet/DuckDB)*
  - `m13-l03`: *NoSQL Taxonomy & Polyglot Persistence: Key-Value, Document (MongoDB), Wide-Column (Cassandra/ScyllaDB) & Graph (Neo4j/TAO)*
  - `m13-l04`: *Vector Databases & Hybrid Search: Embeddings, Cosine/L2 Distance, HNSW, IVF-Flat & `pgvector`*

### Module 14: Distributed Databases, Modern Architectures & Performance Engineering
- **Prerequisites:** `M11`, `M12`, `M13` | **Tracks:** `PRACTICAL`, `INTERNALS`
- **AtlasMart Arc:** AtlasMart expands globally across 3 continents—balancing read latency, cross-region failover, sharding hotkeys, and distributed checkout transactions.
- **Lessons:**
  - `m14-l01`: *Replication Topologies: Single-Leader, Multi-Leader, Leaderless Quorums ($R + W > N$) & Replication Lag*
  - `m14-l02`: *Partitioning & Sharding: Range, Hash, Consistent Hashing (Virtual Nodes), Hotkeys & Rebalancing*
  - `m14-l03`: *CAP Theorem, PACELC & Consistency Models: Linearizability, Sequential, Causal & Eventual Consistency*
  - `m14-l04`: *Distributed Transactions & Consensus: 2PC, Raft/Paxos, Saga Pattern, Outbox & Idempotency*
  - `m14-l05`: *Modern Cloud-Native Architectures: Separation of Compute & Storage (Aurora/Neon), Spanner TrueTime & HTAP*
  - `m14-l06`: *Production Database Performance Engineering: Connection Pooling, Caching (Cache-Aside/Write-Through), Observability & Schema Migrations*

### 3.1 Lesson Content Contract (MDX Frontmatter Schema)

Every lesson file stored in `src/content/lessons/<module>/<lesson-slug>.mdx` MUST validate against this Zod schema in Astro Content Collections:

```typescript
// src/content/config.ts (Lesson Schema Contract)
{
  id: string,                     // e.g., "m09-l02"
  title: string,
  module: number,                 // 1..14
  order: number,
  archetype: "investigation" | "construction" | "postmortem" | "proof" | "duel",
  tracks: ("ACADEMIC" | "EXAM_GATE" | "PRACTICAL" | "INTERNALS")[],
  difficulty: "beginner" | "intermediate" | "advanced",
  estimatedMinutes: number,
  prerequisites: string[],        // Lesson IDs
  atlasMartChapter: string,       // Evolving narrative summary
  labs: string[],                 // Interactive lab IDs embedded in lesson
  datasets: string[],             // Practice DB slugs used
  gateWeightage: "high" | "medium" | "low" | "none",
  aktuUnit: string | null,        // e.g., "Unit III"
  sources: { title: string; url: string; provenance: "verified" | "documented" }[]
}
```

---

## 4. Topic-Level Content Requirements & Misconceptions Registry

### 4.1 Mathematical & Technical Rigor Requirements

Every formal topic must include verified equations, step-by-step worked numericals, and interactive verification:
- **File Organization & Indexing Math:**
  - Unspanned blocking factor: $bfr = \lfloor \frac{B}{R} \rfloor$ where $B$ is block size and $R$ is record size.
  - B+ Tree internal node order $p$: $p \cdot P_{\text{block}} + (p - 1) \cdot K \le B$.
  - B+ Tree leaf node order $p_{\text{leaf}}$: $p_{\text{leaf}} \cdot (K + P_{\text{record}}) + P_{\text{block}} \le B$.
  - Minimum keys in non-root internal node: $\lceil p/2 \rceil - 1$; minimum pointers: $\lceil p/2 \rceil$.
- **Normalization & FD Theory:**
  - Formal proof of Armstrong's axioms (Reflexivity, Augmentation, Transitivity) + derived rules (Union, Decomposition, Pseudotransitivity).
  - Exact step-by-step **Chase Algorithm** table for lossless-join testing on $n$-way decompositions (not just binary $R_1 \cap R_2 \to R_1$ shortcut).
  - Formal proof that 3NF synthesis always preserves both lossless join and dependencies, whereas BCNF guarantees lossless join only.
- **Query Costing:**
  - Block Nested Loop Join I/O: $b_R + \lceil \frac{b_R}{M - 2} \rceil \cdot b_S$ (with $M$ buffer pages).
  - Grace Hash Join I/O: $3(b_R + b_S)$ when partitions fit in memory.
  - External Merge Sort I/O: $2 \cdot b_R \cdot (1 + \lceil \log_{M-1}(\lceil b_R / M \rceil) \rceil)$.
- **Concurrency & Serializability:**
  - Formal conflict-equivalence definition (pairs of operations on same data item where at least one is a write), precedence graph acyclicity theorem, view-serializability polygraph intuition, and strictness hierarchy ($\text{Strict} \subset \text{ACA} \subset \text{Recoverable}$).

### 4.2 High-Priority Common Misconceptions Registry

Every relevant lesson MUST include a dedicated **"Misconception Trap"** callout directly addressing these verified practitioner and student failure modes:

| Topic | Common Misconception | Verified Technical Reality |
| :--- | :--- | :--- |
| **Isolation Levels** | "Repeatable Read prevents all concurrency anomalies except phantoms." | ANSI SQL-92 omitted **lost updates** and **write skew** (Berenson et al. 1995). PostgreSQL and MySQL `REPEATABLE READ` (Snapshot Isolation) still permit write skew unless upgraded to `SERIALIZABLE` or guarded with `SELECT ... FOR UPDATE`. |
| **B-Tree vs B+ Tree** | "Databases use B-trees for indexes." | Production disk-based RDBMSs (PostgreSQL, InnoDB, SQLite) use **B+ trees** (or variants like Lehman-Yao B-link trees). Storing only separator keys in internal nodes maximizes fanout (reducing tree height/disk I/O), and linked leaves enable fast range scans. |
| **3NF vs BCNF** | "Always normalize every table to BCNF." | Every schema has a lossless, dependency-preserving **3NF** decomposition. **BCNF** removes all FD redundancy but is **not always dependency-preserving**, which can force expensive cross-table joins on every write to enforce constraints. |
| **MVCC & Vacuum** | "PostgreSQL updates rows in place like MySQL." | PostgreSQL MVCC creates a new tuple version on every `UPDATE`. Dead tuples cause table/index bloat unless `autovacuum` reclaims them; long-running transactions or stale replication slots block vacuuming and risk **XID wraparound** (PostgreSQL Docs). Non-indexed column updates with free page space use **HOT (Heap-Only Tuple)** optimization. |
| **Composite Indexes** | "An index on `(A, B, C)` speeds up `WHERE B = 5`." | B+ tree composite indexes follow the **leftmost prefix rule**: `(A, B, C)` serves `(A)`, `(A, B)`, and `(A, B, C)` directly, not `(B)` alone. Optimal column order follows **Equality → Range → Sort**. |
| **SQL `NOT IN` & `NULL`** | "`WHERE id NOT IN (SELECT mgr_id FROM emp)` excludes matching rows." | Under SQL Three-Valued Logic, if the subquery returns even one `NULL`, `id NOT IN (..., NULL)` evaluates to `UNKNOWN` for *every* row, returning an empty set. Use `NOT EXISTS` or filter `IS NOT NULL`. |
| **CAP Theorem** | "You can pick CA (Consistency + Availability) in a distributed database." | Network partitions (`P`) are a physical reality, not an optional toggle. During a partition, a system must choose between Consistency (`CP`) and Availability (`AP`); during normal operation, **PACELC** captures the real trade-off between Latency (`L`) and Consistency (`C`). |

---

## 5. Real-World Stories, Documented Case Studies & Evolving App

### 5.1 Documented Production Case Studies (`[DOCUMENTED ARCHITECTURE]`)

Every case study below is anchored in verified engineering publications and linked directly to specific curriculum modules:

1. **Google Spanner — Global External Consistency (Module 14)**
   - *Verified Architecture:* Globally distributed relational database organized into Paxos groups across zones (`zonemaster`, `spanservers`, `location proxy`). Uses the **TrueTime API** (GPS + atomic clocks) to bound clock uncertainty $\epsilon$ and executes a **commit wait** so that if transaction $T_2$ starts after $T_1$ commits in real time, $T_2$'s timestamp is strictly greater ($s_2 > s_1$), achieving external consistency (strict serializability) alongside lock-free snapshot reads via safe time `tsafe`.
   - *Source:* [Corbett et al., USENIX OSDI 2012](https://www.usenix.org/system/files/conference/osdi12/osdi12-final-16.pdf).
2. **Amazon Aurora — "The Log Is the Database" (Modules 12, 14)**
   - *Verified Architecture:* Cloud-native relational engine decoupling compute from a distributed, quorum-replicated storage tier. Instead of shipping full dirty pages over the network, compute nodes stream only redo log records to storage, which applies logs asynchronously to materialize pages. Reported up to 5× MySQL 5.6/5.7 throughput on SysBench write-only benchmarks (and up to 67× at 100GB / 34× at 1TB out-of-cache).
   - *Source:* [Verbitski et al., ACM SIGMOD 2017](https://pages.cs.wisc.edu/~yxy/cs764-f20/papers/aurora-sigmod-17.pdf).
3. **Meta TAO & MyRocks — Social Graph Caching & LSM Storage (Modules 09, 13, 14)**
   - *Verified Architecture:* **TAO** (*The Associations and Objects*) fronts sharded MySQL with a 2-tier cache (follower + leader tiers) absorbing 99.8% of read traffic across billions of reads/sec; inverse edges update asynchronously with offline repair. **MyRocks** replaced InnoDB with an LSM-tree engine (RocksDB) inside MySQL to curb B-tree write amplification and page fragmentation, halving UDB storage vs compressed InnoDB and cutting Messenger storage by 90% with 50× lower read latency vs HBase (trade-off: no gap locks, requiring row-based binlog replication).
   - *Sources:* [Bronson et al., USENIX ATC 2013](https://files.usenix.org/s3fs-public/cdn/atc13-bronson.pdf); [Meta MyRocks (2016)](https://engineering.fb.com/2016/08/31/core-infra/myrocks-a-space-and-write-optimized-mysql-database/); [Messenger Migration (2018)](https://engineering.fb.com/2018/06/26/core-infra/migrating-messenger-storage-to-optimize-performance/).
4. **Uber — PostgreSQL→MySQL MVCC Trade-Offs & Docstore/CacheFront (Modules 09, 11, 14)**
   - *Verified Architecture:* In 2016, Uber documented migrating from PostgreSQL to MySQL primarily due to PostgreSQL's MVCC write amplification on secondary indexes (non-HOT updates create new heap tuples with new physical `CTID`s, requiring updates to every secondary index, whereas InnoDB secondary indexes store logical primary keys). By 2024, Uber's **Docstore** (MySQL + Raft-based distributed storage) paired with **CacheFront** (integrated Redis cache) serves >40 million reads/second.
   - *Sources:* [Uber Docstore & CacheFront (Feb 2024)](https://www.uber.com/in/en/blog/how-uber-serves-over-40-million-reads-per-second-using-an-integrated-cache/); [2016 Migration Analysis](https://postshift.com/why-uber-engineering-switched-from-postgres-to-mysql-uber-engineering-blog/).
5. **Netflix — Multi-Region Active-Active Cassandra & CockroachDB Adoption (Module 14)**
   - *Verified Architecture:* Pioneered multi-region Active-Active resiliency across AWS regions targeting 99.99% availability using asynchronous Cassandra replication and SQS-driven EVCache invalidation (2013). Starting in 2020, Netflix adopted **CockroachDB** for control-plane and strongly consistent workloads (Cloud Drive, Open Connect, Spinnaker), scaling to 100 production clusters and 150+ test clusters by late 2023.
   - *Sources:* [Netflix TechBlog (2013)](https://netflixtechblog.com/active-active-for-multi-regional-resiliency-c47719f6685b); [CockroachDB Case Study (2023)](https://www.cockroachlabs.com/blog/persistence-as-a-service-at-netflix/).
6. **Discord — Scaling Trillions of Messages: MongoDB → Cassandra → ScyllaDB (Modules 09, 13, 14)**
   - *Verified Architecture:* Outgrew MongoDB at 100M messages (index/data exceeded RAM) → moved to Cassandra (12 nodes in 2017 to 177 nodes in 2022, schema `PRIMARY KEY ((channel_id, bucket), message_id)` using Snowflake IDs) → suffered JVM GC pauses and hot partitions → migrated to C++-based **ScyllaDB** in May 2022 behind Rust data services performing request coalescing and consistent `channel_id` routing.
   - *Source:* [Discord Engineering Blog (Mar 2023)](https://discord.com/blog/how-discord-stores-trillions-of-messages).
7. **Stripe & Square — Immutable Double-Entry Ledgers & Idempotency (Modules 03, 11, 14)**
   - *Verified Architecture:* **Stripe Ledger** uses an immutable append-only event log modeling money movement as state machines validating Clearing, Timeliness (99.999%), and Completeness; **Stripe Idempotency** uses client-generated keys to make retried payment writes safe. **Square Books** implements an immutable double-entry accounting database on Cloud Spanner (`books`, `journal_entries`, `book_entries`) with monotonic per-book version counters.
   - *Sources:* [Stripe Ledger (Feb 2024)](https://stripe.com/blog/ledger-stripe-system-for-tracking-and-validating-money-movement); [Stripe Idempotency (2017)](https://stripe.com/blog/idempotency); [Square Books (2019)](https://developer.squareup.com/blog/books-an-immutable-double-entry-accounting-database-service/).

### 5.2 Pedagogical Domain Case Studies (`[PEDAGOGICAL SIMULATION]`)

Clearly labeled interactive simulations teach everyday high-stakes scenarios:
- **Railway Seat Booking (IRCTC-style Concurrency):** Why two passengers cannot safely book Seat `B2-14`—contrasting naive `SELECT` + `UPDATE` race conditions against `UNIQUE(train_id, journey_date, seat_no)`, `SELECT ... FOR UPDATE NOWAIT`, optimistic `version` counters, and 10-minute TTL reservation holds.
- **Bank Transfer & Mid-Commit Power Failure:** Atomicity + WAL recovery when power cuts after debiting Account A (`-₹5,000`) and before crediting Account B (`+₹5,000`).
- **Hospital Clinical Records:** Referential integrity, temporal audit logs, and Row-Level Security ensuring doctors only see assigned patients while lab results remain consistent.
- **Food Delivery Simultaneous Order Dispatch:** Preventing two couriers from claiming the same order via atomic conditional updates (`UPDATE orders SET courier_id = $1, status = 'ASSIGNED' WHERE id = $2 AND status = 'READY'`) and spatial proximity indexing.
- **E-Commerce Flash Sale Inventory Overselling:** Comparing pessimistic row locking, atomic `UPDATE inventory SET qty = qty - 1 WHERE sku = $1 AND qty > 0`, and queue-based reservation.

### 5.3 The Evolving Connected Application: *AtlasMart* (`[FICTIONAL CASE STUDY]`)

To give learners narrative continuity across all 14 modules, **AtlasMart** grows organically from a single-file spreadsheet to a global data platform:
- **M01–M02:** Single bookstore CSV fails → modeled as an ER/EER schema (`Users`, `Sellers`, `Products`, `Orders`, `Warehouses`).
- **M03–M06:** Enforced with foreign keys, `CHECK` constraints, queried via Relational Algebra and SQL, extended with Window Functions (7-day moving sales) and Recursive CTEs (nested product categories).
- **M07:** Tax-rate update anomaly exposes partial & transitive dependencies → decomposed cleanly into 3NF/BCNF.
- **M08–M10:** Catalog hits 10M rows → slotted pages, buffer pool tuning, composite B+ tree indexing (`(category_id, price)`), and `EXPLAIN ANALYZE` rescue checkout latency.
- **M11–M12:** Midnight flash sale triggers lost updates and deadlocks → fixed via Strict 2PL / MVCC / SSI and verified against simulated power crashes with ARIES WAL replay.
- **M13–M14:** Executive BI moves to columnar OLAP (DuckDB/Parquet), semantic search adds `pgvector` HNSW, and global expansion introduces read replicas, consistent-hash sharding, Saga checkout, and outbox CDC.

---

## 6. Diagrams & Visualization Specifications

### 6.1 Purposeful Motion & Anti-Decoration Rule

Every visual element must encode a **causal database invariant** (e.g., disk I/O count, lock wait edge, page fill factor, tuple visibility window). Purely decorative animations, floating particles, and unrequested 3D gimmicks are strictly prohibited.

### 6.2 Visualization Library Mapping

| Visual Category | Recommended Library | License | Rendering & A11y Strategy |
| :--- | :--- | :--- | :--- |
| **Interactive Node/Edge Canvases** (ER Builder, Query Plan Explorer, Schema Graphs) | **React Flow (`@xyflow/react`)** + **ELKjs** auto-layout | MIT (Core) | Built-in Tab/Arrow keyboard navigation, `role="group"`, `ariaLabelConfig`, live announcements |
| **Formal Graph Theory Labs** (Precedence Graphs, Wait-For Deadlock Graphs, FD Closure) | **Cytoscape.js** (`v3.35.1`) | MIT | Headless cycle detection (DFS/Tarjan) + accessible tabular edge-list mirror for screen readers |
| **Data-Structure & Metric Visualizers** (B+ Trees, Slotted Pages, Buffer Pool, Hash Buckets, Cost Charts) | **D3.js** (scales/hierarchy) + **Custom SVG** + **Motion (`motion` v15)** | ISC / MIT | `m` + `LazyMotion` (~4.6 kB); mandatory `<MotionConfig reducedMotion="user">`; `layoutId` for node splits |
| **Static Build-Time Diagrams** (Architecture overviews, simple sequence/state flows) | **Mermaid.js** (pre-rendered to SVG at Astro build time) | MIT | Zero client JS shipped (avoids ~923 kB gzip client bundle); semantic `<title>` and `<desc>` injected |

### 6.3 Color-Blind-Safe Semantic Visual Tokens

All diagrams and labs use a **dual-encoding rule** (color + shape/icon/pattern) meeting WCAG 2.2 AA contrast ($\ge 4.5:1$ text, $\ge 3:1$ UI graphics):
- **Read / Shared Lock (`S`) / Clean Page:** Cool Blue (`#2563EB` light / `#60A5FA` dark) + Solid Border + `S` badge
- **Write / Exclusive Lock (`X`) / Dirty Page:** Warm Amber (`#D97706` light / `#FBBF24` dark) + Dashed Border + `X` badge
- **Committed / Valid / Lossless / Conflict-Free:** Emerald (`#059669` light / `#34D399` dark) + Checkmark icon
- **Aborted / Deadlock Cycle / Anomaly / Violation:** Crimson (`#DC2626` light / `#F87171` dark) + Cross/Alert icon
- **Active Pointer / Current Step / WAL LSN Cursor:** Indigo (`#4F46E5` light / `#818CF8` dark) + Thick Halo

---

## 7. Interactive Laboratory Specifications (20 Virtual Labs)

Every laboratory is built as a lazy-loaded, offline-capable React island (`client:visible` or `client:only="react"`) backed by a pure TypeScript deterministic simulation engine (unit-tested with Vitest + `fast-check`) so that logic is 100% decoupled from UI rendering. Every lab supports **Play / Pause / Step Forward / Step Back / Reset / Preset Scenarios / Export State JSON**.

### Lab 01: Drag-and-Drop ER & EER Diagram Builder (`lab-er-builder`)
- **Educational Purpose:** Master conceptual modeling (Chen & Crow's Foot notations), weak entities, participation constraints, and automatic ER-to-Relational table reduction (including GATE minimum-table counting).
- **Library / Engine:** React Flow (`@xyflow/react`) + ELKjs + custom TS ER-to-DDL compiler.
- **Controls:** Palette (`Entity`, `Weak Entity`, `Relationship`, `Identifying Rel`, `Attribute`, `Key`, `Multivalued`, `ISA Subclass`), notation toggle (Chen ↔ Crow's Foot), cardinality/participation dropdowns, "Compile to Relational Schema & SQL DDL" button.
- **Initial State:** Pre-loaded partial *AtlasMart* schema (`Customer` — `Places` — `Order`) with one intentional modeling flaw (multivalued `phone_numbers` attribute).
- **Animations & Visual Encoding:** Clicking "Compile" highlights each ER construct and animates its transformation into normalized SQL tables, foreign keys, and junction tables.
- **Expected Behavior:** Automatically merges 1:1 and 1:N total-participation relationships into minimal tables while creating separate tables for M:N relationships and multivalued attributes.
- **Edge Cases:** Recursive relationships (Employee–Manager), ternary relationships, weak entity chains (nested identifying keys), disjoint vs overlapping EER specialization.
- **Feedback & Feasibility:** Live lint warnings ("Weak entity `OrderItem` has no partial key", "M:N relationship requires composite PK junction table"). **Feasibility:** High (pure TS + React Flow, offline).

### Lab 02: Relational Algebra Tree & Execution Visualizer (`lab-rel-algebra`)
- **Educational Purpose:** Build intuition for formal operators ($\sigma, \pi, \bowtie, \div, \rho, \cup, -, \times$) and algebraic query equivalence (inspired by RelaX, enhanced with live step-by-step tuple flow).
- **Library / Engine:** Custom recursive-descent Relational Algebra parser/evaluator in TS + D3/React Flow operator tree.
- **Controls:** Unicode operator keypad ($\sigma, \pi, \bowtie, \ltimes, \rtimes, \div, \rho, \cup, \cap, -$), expression editor, "Optimize Tree (Push Selection Down)" toggle, dataset selector.
- **Initial State:** `π_name(σ_dept='CS'(Students ⋈ Enrollments))` on a 12-row university dataset.
- **Animations:** Click any tree node to inspect its intermediate relation; toggle "Push Selection Down" to watch intermediate tuple counts shrink visibly from 48 rows to 6 rows.
- **Expected Behavior:** Strict set semantics (automatic duplicate elimination) with optional bag-semantics toggle to contrast with SQL.
- **Edge Cases:** Relational division by empty divisor, incompatible schemas in set union/difference, ambiguous attribute names requiring $\rho$ rename.
- **Feedback & Feasibility:** Syntax diagnostics with exact character span; compares student expression against target result set. **Feasibility:** High (pure TS, offline).

### Lab 03: SQL Logical Execution Flow Visualizer (`lab-sql-flow`)
- **Educational Purpose:** Eliminate the #1 beginner SQL confusion by animating why `FROM` → `JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `DISTINCT` → `ORDER BY` → `LIMIT` runs in logical order rather than written order.
- **Library / Engine:** SQLite WASM + custom step-snapshot query decomposer.
- **Controls:** Step scrubber (Stage 1–9), editable SQL query (from curated templates or custom), row-highlight inspector.
- **Initial State:** Multi-clause aggregate query on `atlasmart_db` showing why a `SELECT` alias fails inside `WHERE` but works in `ORDER BY`.
- **Animations:** Rows visibly filter out (dimmed/crossed) at `WHERE`, collapse into colored buckets at `GROUP BY`, filter buckets at `HAVING`, project columns at `SELECT`, and reorder at `ORDER BY`.
- **Edge Cases:** `NULL` grouping behavior, `COUNT(*)` vs `COUNT(col)`, empty group sets, `HAVING` without `GROUP BY`.
- **Feedback & Feasibility:** Explains *why* each clause rejected specific rows or threw a column-scope error. **Feasibility:** High (SQLite WASM + deterministic stage runner).

### Lab 04: Animated Row-Transformation Join Lab (`lab-join-animator`)
- **Educational Purpose:** Visually contrast `INNER`, `LEFT`, `RIGHT`, `FULL OUTER`, `CROSS`, `SEMI`, and `ANTI` joins—and compare physical execution (Nested Loop vs Hash Join vs Sort-Merge Join).
- **Library / Engine:** Custom SVG + Motion (`layoutId`) + pure TS join iterator.
- **Controls:** Join type tabs, physical algorithm selector (Nested Loop / Hash / Sort-Merge), speed slider, "Add Duplicate Key" & "Add NULL Key" buttons.
- **Initial State:** Two 5-row tables (`Employees`, `Departments`) with 1 unmatched employee, 1 empty department, and 1 `NULL` foreign key.
- **Animations:** In Hash Join mode, builds an explicit hash bucket table from the smaller relation, then probes each outer row; unmatched rows visibly emit `NULL`-padded tuples in outer joins.
- **Edge Cases:** Many-to-many join row explosion, `NULL = NULL` evaluating to `UNKNOWN` (never matching in equi-joins), self-joins.
- **Feedback & Feasibility:** Live counter of comparisons, hash probes, and output cardinality. **Feasibility:** High (pure TS + Motion).

### Lab 05: Functional Dependency, Closure & Canonical Cover Simulator (`lab-fd-closure`)
- **Educational Purpose:** Master Armstrong's axioms, attribute closure ($X^+$), superkey/candidate key enumeration, and canonical (minimal) cover derivation for GATE and schema design.
- **Library / Engine:** Pure TS FD engine + Cytoscape.js dependency graph.
- **Controls:** Relation schema input (`R(A,B,C,D,E)`), FD list editor (`A -> B`, `BC -> D`), "Compute $X^+$", "Find All Candidate Keys", "Compute Canonical Cover" step-by-step buttons.
- **Initial State:** Classic 5-attribute schema with 2 candidate keys and 1 extraneous attribute.
- **Animations:** Highlights each fired FD rule in order as attributes accumulate into $X^+$; visually crosses out redundant FDs and extraneous LHS attributes during canonical cover.
- **Edge Cases:** Cyclic FDs (`A -> B`, `B -> A`), attributes appearing on neither side (must be in every candidate key), empty FD set.
- **Feedback & Feasibility:** Shows exact Armstrong proof trace; warns when multiple valid canonical covers exist. **Feasibility:** High (pure TS, property-tested via `fast-check`).

### Lab 06: Step-by-Step Normalization Laboratory (`lab-normalization`)
- **Educational Purpose:** Transform an unnormalized table through 1NF → 2NF → 3NF → BCNF → 4NF while verifying lossless join (Chase algorithm) and dependency preservation.
- **Library / Engine:** Pure TS normalization & Chase tableau engine + interactive React table UI.
- **Controls:** Mode toggle (`Auto-Decompose` vs `Manual Student Split`), target normal form selector, "Run Chase Lossless Test", "Check Dependency Preservation".
- **Initial State:** *AtlasMart* unnormalized `OrderSheet` table containing partial and transitive dependencies + a preset classic BCNF dependency-loss example (`R(A,B,C)` with `AB -> C, C -> B`).
- **Animations:** Animates row-level anomalies (editing a tax rate leaves stale duplicates) before decomposition; fills the Chase matrix cell-by-cell until an all-$a_i$ row proves losslessness (or fails with a concrete spurious-tuple counterexample).
- **Edge Cases:** Lossy decomposition generating phantom rows on natural join; BCNF breaking dependency preservation (`AB -> C` lost when split into `R1(C,B)` and `R2(A,C)`).
- **Feedback & Feasibility:** Explicitly explains why 3NF synthesis preserves all FDs while BCNF may not. **Feasibility:** High (pure TS).

### Lab 07: B-Tree & B+ Tree Interactive Laboratory (`lab-bplustree`)
- **Educational Purpose:** Build deep intuition for tree fanout, height, node splitting, leaf sibling linking, range scans, and why sequential `BIGINT` inserts beat random `UUIDv4` inserts.
- **Library / Engine:** Pure TS B-Tree & B+ Tree engine + D3 hierarchy + Custom SVG + Motion.
- **Controls:** Tree type toggle (`B-Tree` vs `B+ Tree`), Order $m$ (`3..7`), `Insert`, `Delete`, `Search`, `Range Scan [low, high]`, bulk presets (`Sequential 1..20` vs `Random UUID-like`), "Show Page Fill % & Disk I/O Counter".
- **Initial State:** Order-4 B+ Tree with 9 keys showing leaf sibling pointers.
- **Animations:** Smoothly animates key traversal down root-to-leaf, node overflow highlighting, middle-key promotion (copy-up in B+ tree leaf vs push-up in internal node), and underflow borrow/merge on deletion.
- **Edge Cases:** Cascading root splits (tree height increases), root collapse on delete, duplicate keys, deleting separator keys in B+ trees.
- **Feedback & Feasibility:** Live telemetry: tree height, average page fill factor %, and disk page reads for point vs range queries. **Feasibility:** High (pure TS + `fast-check` invariant suite).

### Lab 08: Static & Dynamic Hash Indexing Lab (`lab-hashing`)
- **Educational Purpose:** Visualize bucket overflows, Extendible Hashing (global depth $d$, local depth $d_i$, directory doubling), and Linear Hashing (split pointer `next`, round $level$).
- **Library / Engine:** Pure TS hashing engine + Custom SVG + Motion.
- **Controls:** Mode (`Static Chaining` / `Extendible Hashing` / `Linear Hashing`), bucket capacity (`2..4`), hash function inspector (binary prefix/suffix bits), `Insert Key`, `Delete Key`, `Search`.
- **Initial State:** Extendible Hash table with Global Depth = 2 and 3 buckets (two pointers sharing one bucket).
- **Animations:** Displays binary hash bits with highlighted prefix/suffix; animates bucket split without directory doubling when $d_i < d$, vs full directory doubling when $d_i = d$.
- **Edge Cases:** Hash collisions forcing multi-step directory doubling, load factor threshold triggers in Linear Hashing, explaining why hash indexes cannot answer `BETWEEN` range queries.
- **Feedback & Feasibility:** Reports disk I/O count, overflow chains, and load factor. **Feasibility:** High (pure TS).

### Lab 09: Transaction Timeline & Schedule Interleaving Simulator (`lab-tx-timeline`)
- **Educational Purpose:** Understand how concurrent transactions interleave `R(X)`, `W(X)`, `COMMIT`, and `ABORT` operations over wall-clock time.
- **Library / Engine:** Custom TS deterministic transaction engine + SVG swimlane timeline.
- **Controls:** Drag-and-drop operations across `T1`, `T2`, `T3` swimlanes; edit initial DB values (`A = 1000, B = 1000`); step through execution; inject `ABORT` at any tick.
- **Initial State:** Two bank transfers interleaving on Account `A`.
- **Animations:** Swimlane cursor advances step-by-step, updating local transaction buffers vs shared database state and highlighting invariant violations (e.g., total money $A + B \ne 2000$).
- **Edge Cases:** Cascading aborts when `T2` reads uncommitted data from aborted `T1`; blind writes.
- **Feedback & Feasibility:** Instant classification of final state vs serial execution outcomes (`T1→T2` vs `T2→T1`). **Feasibility:** High (pure TS; solves WASM single-connection limit).

### Lab 10: Isolation Anomalies & Hermitage Lab (`lab-isolation-anomalies`)
- **Educational Purpose:** Reproduce and dissect Dirty Write, Dirty Read, Non-Repeatable Read, Phantom Read, Lost Update, and Write Skew across ANSI SQL levels and real engines (PostgreSQL, MySQL InnoDB).
- **Library / Engine:** Pure TS multi-version & lock-aware simulator modeled directly on Martin Kleppmann's **Hermitage** test cases (`G0`, `G1a–c`, `P4`, `G-single`, `G2-item`, `G2`).
- **Controls:** Anomaly preset picker (including Hospital On-Call Doctor **Write Skew**), isolation level dropdown (`Read Uncommitted`, `Read Committed`, `Repeatable Read / SI`, `Serializable / SSI`), engine behavior toggle (`ANSI Spec` vs `PostgreSQL` vs `MySQL InnoDB`).
- **Initial State:** Hospital On-Call Doctor scenario (2 doctors on call; both try to go off-call simultaneously under Snapshot Isolation → 0 doctors left!).
- **Animations:** Highlights snapshot visibility windows, blocked waits, or serialization failure (`ERROR: could not serialize access due to read/write dependencies`).
- **Edge Cases:** Showing why PostgreSQL `READ UNCOMMITTED` behaves like `READ COMMITTED`, and why `REPEATABLE READ` stops phantoms in PG via SI yet still allows write skew.
- **Feedback & Feasibility:** Explicit `[PEDAGOGICAL SIMULATION]` badge explaining why a custom engine is used instead of single-user WASM. **Feasibility:** High.

### Lab 11: Serializability, Precedence Graph & Recoverability Lab (`lab-serializability`)
- **Educational Purpose:** Build mastery over GATE's highest-yield concurrency topic: conflict pairs, precedence graph cycle detection, topological serial order, view serializability, and recoverability hierarchy.
- **Library / Engine:** Pure TS schedule analyzer + Cytoscape.js directed graph.
- **Controls:** Schedule text input (e.g., `R1(A), W2(A), R2(B), W1(B), C1, C2`) or visual builder, "Highlight Conflicts", "Check View Serializability (Blind Writes)", "Check Recoverable / ACA / Strict".
- **Initial State:** Classic 3-transaction schedule with a hidden cycle `T1 → T2 → T3 → T1`.
- **Animations:** Draws directed conflict edges (`RW`, `WR`, `WW`) one by one; pulses any detected cycle in crimson, or animates Kahn's topological sort to output all equivalent serial orders.
- **Edge Cases:** Non-conflict-serializable schedule that *is* view-serializable (blind-write Thomas Write pattern); recoverable but non-cascadeless schedules.
- **Feedback & Feasibility:** Lists every conflicting pair `(op_i, op_j)` and explains exact recoverability violations. **Feasibility:** High (pure TS + `fast-check`).

### Lab 12: Locking Protocols, Multigranularity & Deadlock Simulator (`lab-locking-deadlock`)
- **Educational Purpose:** Demonstrate Strict 2PL, lock compatibility matrices (`S`, `X`, `IS`, `IX`, `SIX`), Wait-For Graph deadlock detection, and Wait-Die / Wound-Wait prevention.
- **Library / Engine:** Pure TS Lock Manager + Cytoscape.js Wait-For Graph + lock table UI.
- **Controls:** Protocol selector (`Basic 2PL`, `Strict 2PL`, `Wait-Die`, `Wound-Wait`, `Multigranularity`), interactive lock compatibility matrix, step-through deadlock scenario (`T1` locks `A` wants `B`; `T2` locks `B` wants `A`).
- **Initial State:** 2-transaction deadlock on Railway Seats `12A` and `12B`.
- **Animations:** Shows lock queues per resource, blocked transaction states, real-time Wait-For Graph cycle formation, and victim abort/rollback (or timestamp-based preemption in Wound-Wait).
- **Edge Cases:** Lock upgrade deadlock (`T1` and `T2` both hold `S(A)` and both request `X(A)`), starvation in naive retry.
- **Feedback & Feasibility:** Explains *why* Wait-Die is non-preemptive (older waits, younger dies) vs Wound-Wait preemptive (older wounds younger). **Feasibility:** High.

### Lab 13: MVCC Version History, Vacuum & HOT Explorer (`lab-mvcc`)
- **Educational Purpose:** Demystify Multi-Version Concurrency Control (`xmin`, `xmax`, snapshot active-list), tuple chains, dead tuple bloat, PostgreSQL Autovacuum, and Heap-Only Tuple (HOT) updates.
- **Library / Engine:** Pure TS MVCC page/tuple-chain simulator + Custom SVG + Motion.
- **Controls:** Spawn new transaction (`BEGIN`), `UPDATE` indexed vs non-indexed column, `SELECT` (shows exact visible version per TX), "Run VACUUM", "Hold Long-Running TX Open".
- **Initial State:** Table `accounts` with 1 row (`id=1, balance=500, xmin=100, xmax=∞`) and two concurrent transactions (`TX 101`, `TX 102`).
- **Animations:** Visualizes new physical tuple versions appended to heap page, index pointer updates (or HOT chain skip when updating non-indexed column), and dead tuples turning gray until `VACUUM` reclaims them.
- **Edge Cases:** Long-running read transaction blocking `VACUUM` from reclaiming dead tuples (demonstrating bloat), Write-Write conflict forcing first-committer-wins abort.
- **Feedback & Feasibility:** Clear `[PEDAGOGICAL SIMULATION]` modeled on PostgreSQL 19 MVCC/HOT docs. **Feasibility:** High.

### Lab 14: ARIES Crash Recovery & WAL Simulator (`lab-aries-wal`)
- **Educational Purpose:** Make Write-Ahead Logging and the 3-phase ARIES algorithm (Analysis, Redo, Undo) concrete by letting learners trigger a power crash at any millisecond.
- **Library / Engine:** Pure TS WAL + Buffer Pool + Disk simulator + synchronized 4-pane UI (WAL Log, Buffer Pool, Disk Pages, DPT/TT Tables).
- **Controls:** Execute TX writes/commits/aborts, trigger `CHECKPOINT`, flush single dirty page, **"PULL POWER PLUG (CRASH!)"**, then step through `Phase 1: Analysis` → `Phase 2: Redo` → `Phase 3: Undo`.
- **Initial State:** 3 active transactions (`T1` committed, `T2` uncommitted with dirty page flushed to disk [STEAL], `T3` committed with dirty page still only in RAM [NO-FORCE]).
- **Animations:** Crash instantly wipes RAM Buffer Pool; Analysis reconstructs Transaction Table & Dirty Page Table from last checkpoint; Redo replays from `min(recLSN)` checking `pageLSN`; Undo walks `prevLSN` backwards writing Compensation Log Records (CLRs).
- **Edge Cases:** Crash *during* recovery (showing why CLRs prevent infinite undo loops), WAL violation demo (showing data corruption if dirty page flushes before WAL record).
- **Feedback & Feasibility:** Highlights exact LSN comparisons (`pageLSN < log.LSN`). **Feasibility:** High.

### Lab 15: Query Execution Plan Explorer (`lab-query-plan`)
- **Educational Purpose:** Teach learners to read, compare, and optimize real execution plan trees (`Seq Scan`, `Index Scan`, `Index-Only Scan`, `Bitmap Heap Scan`, `Hash Join`, `Nested Loop`).
- **Library / Engine:** Live PGlite (`EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)`) + SQLite WASM (`EXPLAIN QUERY PLAN`) + React Flow / D3 plan tree visualizer.
- **Controls:** SQL editor, "Run & Visualize Plan", "Compare Before/After Index", node cost/rows/actual-time inspector, highlight bottleneck button (flags highest self-time or worst cardinality misestimation).
- **Initial State:** Unindexed join query on `atlasmart_db` showing an expensive Nested Loop / Seq Scan, with a 1-click "Add Composite Index" experiment.
- **Animations:** Edge thickness scales logarithmically with actual row count flowing between operators; red badges flag 10×+ estimated-vs-actual row mismatches.
- **Edge Cases:** Stale statistics (`ANALYZE` fixes bad plan), non-sargable predicate (`WHERE LOWER(email) = ...`) disabling B+ tree index.
- **Feedback & Feasibility:** Actionable tuning hints grounded in actual plan JSON. **Feasibility:** High (PGlite returns native PostgreSQL JSON plans offline!).

### Lab 16: Index Performance Comparison Laboratory (`lab-index-bench`)
- **Educational Purpose:** Give visceral empirical proof of why unindexed queries crawl and when indexes hurt write throughput.
- **Library / Engine:** SQLite WASM (`opfs-sahpool` or memory Worker) executing real queries on a generated 50,000–100,000 row *AtlasMart* dataset + D3 latency/I/O bar chart.
- **Controls:** Dataset size (`10K`, `50K`, `100K`), toggle indexes (`None`, `Single Col`, `Composite (cat, price)`, `Composite (price, cat)`, `Covering Index`), run `SELECT` benchmark vs `BULK INSERT` write-overhead benchmark.
- **Initial State:** 50,000 product rows with zero secondary indexes.
- **Animations:** Live progress bar comparing real browser execution ms + rows scanned (`EXPLAIN QUERY PLAN` scan type).
- **Edge Cases:** Demonstrating composite leftmost-prefix failure, low-selectivity boolean column (`is_active = 1`) where full scan beats index, and write slowdown with 6+ indexes.
- **Feedback & Feasibility:** Mobile safeguard caps default rows at 20K on iOS Safari to respect WASM RAM limits. **Feasibility:** High.

### Lab 17: Storage Engine: Slotted Pages, Buffer Pool & LSM-Tree Lab (`lab-storage-engine`)
- **Educational Purpose:** Visualize how bytes actually live on disk pages, how buffer pools evict frames, and how LSM-Trees trade write speed for compaction/read amplification.
- **Library / Engine:** Pure TS storage simulator + Custom SVG + Motion.
- **Controls:** 3 sub-tabs: (1) **Slotted Page Inspector** (insert/delete variable-length tuples, watch slot array grow down & tuple data grow up, run page compaction); (2) **Buffer Pool Lab** (frame count `3..6`, policy `LRU` vs `Clock` vs `LRU-K`, trigger Sequential Scan Flooding); (3) **LSM-Tree Lab** (insert/update/delete keys into MemTable → flush to L0 SSTable → Bloom filter check → Size-Tiered vs Leveled compaction).
- **Initial State:** 4-frame Buffer Pool running LRU right before a 5-page sequential scan wipes out hot index pages.
- **Animations:** Live hit/miss ratio, pin count badges, dirty bit indicators, and Bloom filter false-positive bit-array visualization.
- **Edge Cases:** Trying to evict a pinned page (`pin_count > 0`), tombstones in LSM-Tree deletions persisting until deepest compaction.
- **Feedback & Feasibility:** Quantifies Read, Write, and Space Amplification in real time. **Feasibility:** High.

### Lab 18: Replication & Sharding Simulator (`lab-rep-shard`)
- **Educational Purpose:** Understand leader-follower replication lag (read-your-writes anomaly), range vs hash sharding hotkeys, and Consistent Hashing with Virtual Nodes.
- **Library / Engine:** Pure TS distributed topology simulator + D3/SVG ring & node diagram.
- **Controls:** Replication mode (`Sync` / `Async` / `Semi-Sync`), network latency slider (`10ms..2000ms`), sharding mode (`Range`, `Modulo Hash`, `Consistent Hashing`), virtual nodes per shard (`1..8`), "Add Node / Kill Node", "Send Celebrity Hotkey Burst".
- **Initial State:** 1 Leader + 2 Async Followers where a user updates their profile and immediately reads stale data from Follower 2.
- **Animations:** Packets travel along edges; adding a 4th node in `key % N` triggers massive red key-migration storm vs minimal localized migration on the Consistent Hashing ring.
- **Edge Cases:** Split-brain on network partition, monotonic reads violation across replicas, skewed celebrity partition in hash sharding.
- **Feedback & Feasibility:** Reports % keys moved on rebalance and stale-read rate. **Feasibility:** High.

### Lab 19: Distributed Consistency, Quorums, Raft & CAP/PACELC Lab (`lab-distributed-cap`)
- **Educational Purpose:** Turn abstract distributed systems theory into hands-on fault injection (inspired by Jepsen/Maelstrom, simplified for browser learning).
- **Library / Engine:** Pure TS discrete-event network simulator + Custom SVG cluster topology.
- **Controls:** 2 sub-tabs: (1) **Quorum & CAP Lab** (Nodes $N=3$ or $5$, sliders for $W$ and $R$, "Cut Network Partition" scissors tool, Read/Write client buttons); (2) **Raft Consensus Lab** (5 nodes, election timeout bars, "Kill Leader", "Partition Leader", send client write).
- **Initial State:** 5-node cluster with $N=5, W=3, R=3$ ($W+R > N$).
- **Animations:** Shows strict quorum overlap ($W+R > N$) guaranteeing latest version vs sloppy/non-overlapping ($W=2, R=2$) returning stale values; Raft animates heartbeats, term increments, `RequestVote`, and log replication commits.
- **Edge Cases:** Minority partition cannot commit in Raft (CP behavior), dual-leader split vote resolved by randomized timeouts, vector clock concurrent-write conflict detection.
- **Feedback & Feasibility:** Clear `[PEDAGOGICAL SIMULATION]` badge. **Feasibility:** High.

### Lab 20: Full DBMS Architecture Explorer (`lab-dbms-architecture`)
- **Educational Purpose:** Provide the "mental map" connecting all 14 modules by tracing a single SQL query (`SELECT name FROM products WHERE price < 500`) through every subsystem.
- **Library / Engine:** React Flow interactive architecture blueprint + synced step-through drawer.
- **Controls:** Query type selector (`SELECT with Index`, `UPDATE with Crash`, `JOIN Query`), step-forward trace button, click any subsystem box (`Transport/Auth`, `Parser`, `Binder`, `Optimizer`, `Executor`, `Lock Manager`, `Buffer Pool`, `Access Methods / B+ Tree`, `WAL Manager`, `Disk Storage`) to jump to its lesson & lab.
- **Initial State:** High-level layered DBMS diagram (modeled on Hellerstein, Stonebraker & Hamilton 2007).
- **Animations:** A glowing data/control token flows through each component showing exact intermediate artifacts (SQL string → AST → Logical Plan → Physical Plan → Page Request → Pin Frame → Tuple Output).
- **Feedback & Feasibility:** Serves as the central visual navigation hub on `/architecture`. **Feasibility:** High.

---

## 8. SQL Playground Architecture (Browser-Native WASM)

### 8.1 Symmetric Evaluation of Browser-Based SQL Engines (Verified Dec 2026)

| Dimension | Official SQLite WASM (`@sqlite.org/sqlite-wasm`) | `sql.js` | DuckDB-Wasm (`@duckdb/duckdb-wasm`) | PGlite (`@electric-sql/pglite`) |
| :--- | :--- | :--- | :--- | :--- |
| **Verified Latest Version** | `3.55.0-build1` (Dec 2026) | `1.17.0` (Nov 2026) | `1.33.1-dev57.0` (pin `1.32.0` for OPFS stability) | `0.6.4` (Dec 2026) |
| **License** | Engine: Public Domain; npm wrapper: Apache-2.0 | SQLite: Public Domain; wrapper: MIT | MIT | Dual: Apache-2.0 / PostgreSQL License |
| **WASM + JS Bundle Size** | `~939 kB` raw / `~260–402 kB` gzip-brotli | `~1 MB` raw WASM | `~18–34.6 MB` raw / `~4.2–6.4 MB` compressed (+ autoloaded extensions) | `~3.7 MB` gzipped (+ separate extensions like `pgvector`) |
| **SQL Dialect & Features** | Full SQLite 3: CTEs, Recursive CTEs, Window Functions, Triggers, FKs, Savepoints, JSON1, FTS5, `EXPLAIN QUERY PLAN`. No PL/pgSQL. | Same SQLite 3 core (standard build omits FTS5). No stored procedures. | Analytical OLAP SQL (Postgres-like): CTEs, Window Functions, Parquet/Arrow/JSON, MVCC snapshot TXs. No verified browser triggers/PL/pgSQL. | Full PostgreSQL in single-user WASM: CTEs, Windows, Triggers, PL/pgSQL, JSONB, `EXPLAIN ANALYZE` JSON, **`pgvector`**. |
| **Browser Persistence** | In-memory, `opfs` VFS, **`opfs-sahpool`** (fastest, Worker), `opfs-wl` (2025+ browsers) | In-memory only (manual `Uint8Array` snapshot to IndexedDB) | `:memory:`, `opfs://` (Worker, requires `CHECKPOINT`) | In-memory, **IndexedDB (`idb://`)**, OPFS (Worker) |
| **COOP / COEP Required?** | `opfs`: Yes. **`opfs-sahpool` & memory: NO** | **NO** | Single-thread (`eh`/`mvp`): **NO**. Multi-thread (`coi`): Yes | **NO** (for memory / IndexedDB) |
| **Safety & Timeout Cancellation** | Dedicated Web Worker + `worker.terminate()` (use direct Worker + `oo1` API; `Worker1`/`Promiser1` deprecated Apr 2026) | Dedicated Web Worker + `worker.terminate()` | `AsyncDuckDB` Web Worker + `db.terminate()` | Dedicated Web Worker + `worker.terminate()` |
| **Multi-Connection Concurrency** | **NO** (OPFS `SyncAccessHandle` exclusive lock; 2nd tab hits `SQLITE_BUSY`) | **NO** (single in-memory instance) | Coarse single-instance MVCC; no cross-tab OPFS concurrency | **NO** (PostgreSQL single-user mode; multi-tab proxies via leader) |
| **Mobile (iOS Safari) Fit** | **Excellent** with `opfs-sahpool` (avoids Safari `<17` sub-worker bug) | Good for small DBs; risky if DB large in RAM | Heavy RAM footprint; cap datasets on mobile | Moderate-heavy (`3.7 MB` gzip); lazy-load on demand |
| **Offline PWA Support** | **Strong** | **Strong** | **Moderate** (large precache) | **Strong** |

### 8.2 Recommended Multi-Engine Playground Architecture

No single browser WASM engine satisfies every DBMS requirement simultaneously. DBMS Universe implements a **tiered, lazy-loaded 3-Engine + Virtual Simulator architecture**:

1. **Primary Default Engine — Official SQLite WASM (`@sqlite.org/sqlite-wasm` + `opfs-sahpool`)**
   - *Why:* Tiny footprint (`~350 kB` compressed), zero `COOP`/`COEP` header requirement (preserving OAuth popups, embeds, and CDN assets), instant cold start on mobile and desktop, full offline PWA caching, and native OPFS persistence.
   - *Covers:* Modules 03–06 core SQL, triggers, views, recursive CTEs, window functions, `EXPLAIN QUERY PLAN`, and Lab 16 indexing benchmarks.
2. **PostgreSQL Engine (Lazy-Loaded On Demand) — PGlite (`@electric-sql/pglite`)**
   - *Why:* True PostgreSQL dialect without a server VM—unlocks `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` for Lab 15, `PL/pgSQL` stored procedures, `JSONB` GIN indexing, `ROLLUP`/`CUBE`, and `pgvector` (`@electric-sql/pglite-pgvector`) for Module 13 Vector DB labs.
   - *Persistence:* `idb://dbms-universe-pg` (no `COOP`/`COEP` required).
3. **OLAP / Columnar Engine (Lazy-Loaded On Demand) — DuckDB-Wasm (pinned `1.32.0`, single-threaded `eh` bundle)**
   - *Why:* Demonstrates real columnar storage, vectorized execution, and Parquet/CSV analytics in Module 13 (OLTP vs OLAP) without requiring multi-threaded `COOP`/`COEP`.
4. **Deterministic Concurrency & Internals Engine — Pure TypeScript Virtual Simulator**
   - *Why:* **Critical architectural finding:** All four browser WASM engines run in single-writer/single-user mode and *cannot* natively hold two simultaneous blocking database sessions to demonstrate dirty reads, `SELECT ... FOR UPDATE` deadlocks, or write skew. Therefore, Labs 09–14 and 17–19 execute on a verified, deterministic TypeScript simulation kernel—clearly badged `[PEDAGOGICAL SIMULATION]`.

### 8.3 Playground UX, Security & Resilience Engineering

- **Execution Sandboxing & Timeout Guard:** Every SQL execution runs inside a dedicated Web Worker with a configurable timeout (default **5 seconds** for interactive runs, **3 seconds** for auto-grader tests). Infinite recursive CTEs or Cartesian-join bombs trigger `worker.terminate()`, display a clear explanation ("Query exceeded 5s safety limit—check for missing JOIN condition or unbounded recursive CTE"), and respawn a clean worker from the saved snapshot in `<150ms`.
- **No Silent `:memory:` Fallback:** Following SQLite WASM best practices, if OPFS initialization fails (e.g., private browsing mode), display a non-intrusive banner ("Temporary Session Mode — export your SQL to save locally") and call `navigator.storage.persist()` for persistent sessions to mitigate Safari's 7-day ITP eviction cap.
- **iOS Safari RAM Guardrail:** Detect mobile/WebKit environments and enforce a 50K-row cap on generated benchmark tables + manual "Unload Engine Memory" button when switching between PGlite and DuckDB-Wasm (since WASM linear memory cannot shrink once grown).
- **Schema Inspector, Data Explorer & Import/Export:** Collapsible left drawer showing live tables, column types, PK/FK badges, indexes, and row counts; CSV/JSON/SQL dump import & export; virtualized result grid (renders 10,000+ rows smoothly with `NULL` distinct styling, column type badges, and copy-as-Markdown/CSV).
- **Safe Automatic SQL Query Grader:**
  1. Executes student query against **3 hidden test datasets** (nominal, empty/edge-case, `NULL`/tie-breaking) inside fresh cloned in-memory DB snapshots (preventing DML mutations from poisoning subsequent tests).
  2. Compares normalized result sets using **order-insensitive multiset comparison** by default (or strict order when the prompt mandates `ORDER BY`) with configurable floating-point tolerance ($\epsilon = 10^{-4}$).
  3. Supports optional **structural & plan assertions**: e.g., verifying via `EXPLAIN QUERY PLAN` / `EXPLAIN JSON` that an indexing exercise uses `SEARCH ... USING INDEX` rather than `SCAN TABLE`, avoiding fragile AST-only equivalence traps.

---

## 9. Dataset & Question-Bank Strategy

### 9.1 Eight Realistic Practice Databases

All 8 databases ship as deterministic, version-controlled SQL seed files (`src/data/datasets/<slug>.sql`) compatible with both SQLite WASM and PGlite, featuring realistic relational constraints, intentional data quirks (nulls, ties, multi-level hierarchies), and progressive 10-challenge ladders:

| Dataset Slug | Domain & Core Tables | Scale (Default / Bench) | Key Constraints & Quirks | Primary Curriculum Alignment |
| :--- | :--- | :--- | :--- | :--- |
| **`atlasmart_db`** | E-Commerce (`customers`, `sellers`, `categories`, `products`, `orders`, `order_items`, `inventory`, `reviews`) | 2.5K rows / 50K bench | Self-referencing `categories.parent_id`, `CHECK(stock >= 0)`, composite PKs, soft-deleted sellers | All 14 Modules (evolving app), Window Functions, Indexing |
| **`bank_db`** | Double-Entry Banking (`customers`, `accounts`, `journal_entries`, `ledger_lines`, `transfers`, `loans`) | 3K rows | Immutable append-only `ledger_lines`, `CHECK(debit >= 0 AND credit >= 0)`, balance invariants | ACID, Transactions, Isolation, Recovery, Triggers |
| **`railgrid_db`** | Railway Reservations (`stations`, `trains`, `routes`, `coaches`, `seats`, `bookings`, `passengers`, `waitlist`) | 4K rows | `UNIQUE(train_id, journey_date, coach_id, seat_no)`, waitlist priority queue, multi-leg segments | Concurrency, Deadlocks, Recursive Route CTEs, ER Modeling |
| **`hospital_db`** | Clinical Records (`departments`, `doctors`, `patients`, `admissions`, `prescriptions`, `lab_results`, `on_call_shifts`) | 2K rows | Temporal date ranges (`admitted_at <= discharged_at`), nullable `discharged_at`, doctor shift overlaps | Write Skew, RLS Security, Normalization, Outer Joins |
| **`university_db`** | Academic System (`departments`, `instructors`, `students`, `courses`, `prerequisites`, `sections`, `enrollments`) | 1.5K rows | Classic Silberschatz-inspired structure (original synthetic data), cyclic prereq edge cases, GPA weights | Relational Algebra (Division!), TRC/DRC, GATE SQL |
| **`library_db`** | Library Circulation (`books`, `authors`, `book_authors`, `copies`, `members`, `loans`, `fines`) | 1.5K rows | M:N `book_authors`, weak entity `copies`, overdue fine calculations, active vs returned loans | Beginner SQL, ER-to-Relational, Triggers, Project 01 |
| **`social_db`** | Social Graph (`users`, `follows`, `posts`, `comments`, `likes`, `hashtags`, `post_tags`) | 5K rows | Asymmetric directed `follows` graph, `CHECK(follower_id <> followee_id)`, celebrity hotkey user | Self-Joins, Recursive Graph Traversal, Sharding Hotkeys |
| **`swiftbite_db`** | Food Delivery (`restaurants`, `menu_items`, `couriers`, `orders`, `order_events`, `deliveries`) | 3K rows | State-machine transitions (`PLACED → ACCEPTED → ASSIGNED → DELIVERED`), lat/lng coordinates | Atomic Dispatch Updates, Geospatial Concepts, JSONB |

### 9.2 Complete Assessment System & IP/Copyright Governance

DBMS Universe supports **17 distinct question and practice formats**:
1. Conceptual Short-Answer (rubric-guided self-check)
2. Single-Choice MCQ (standard university & GATE format)
3. Multiple-Select Question (MSQ — GATE style, zero partial credit)
4. Numerical Answer Type (NAT — exact integer or float range, e.g., B+ tree order, disk blocks)
5. Live SQL Coding Challenges (auto-graded on 3 hidden datasets)
6. SQL Query Debugging (fix a broken `NULL`, `GROUP BY`, or `JOIN` bug)
7. Output Prediction (predict exact row count / output before running)
8. ER Diagram Design Problems (validated in Lab 01 schema compiler)
9. Functional Dependency & Normalization Exercises (validated in Labs 05–06)
10. Transaction Schedule & Serializability Problems (validated in Lab 11)
11. Indexing & Storage Cost Calculations (step-by-step formula breakdown)
12. Query Execution Plan Optimization Challenges (must eliminate `SCAN TABLE`)
13. Technical Interview Scenarios (system design + SQL + schema critique)
14. GATE CS Exam Prep Tracks (original GATE-caliber questions mapped to GATE CS Section 9 + curated external links to official IIT organizing-institute past papers)
15. University Exam Prep Sets (mapped to AKTU `BCS501` Units I–V, CMU/Berkeley/MIT problem styles)
16. Real-World Case Study Assignments (architecture trade-off critiques)
17. Active-Recall Flashcards & Cheat-Sheet Revision Decks

**Strict Copyright & IP Policy:**
- **100% Original Question Bank:** Never copy or scrape proprietary questions from GateOverflow, Made Easy, LeetCode, DataLemur, or textbook solution manuals. Every question in `src/data/questions/` is originally authored under CC BY-SA 4.0.
- **External Official Links Only:** Where referencing official GATE CS previous-year questions (PYQs) or university exams, store only metadata (year, topic tag, concept tested) and link directly to official IIT GATE archives, paired with an **original isomorphic twin problem** testing the exact same mathematical concept.

### 9.3 Question JSON Schema & Adaptive Mastery Engine

Every question conforms to a strict TypeScript/JSON schema:
```json
{
  "id": "q-m09-nat-014",
  "type": "NAT",
  "tracks": ["EXAM_GATE", "ACADEMIC"],
  "module": 9,
  "lessonId": "m09-l02",
  "difficulty": "hard",
  "prerequisites": ["m08-l02", "m09-l01"],
  "provenance": "original_authored",
  "promptMarkdown": "A B+ tree index has block size 4096 B, key size 12 B, block pointer 8 B, and record pointer 10 B. Compute the maximum order $p$ of an internal node.",
  "answer": { "exact": 205, "tolerance": 0 },
  "stepByStepSolution": "Internal node inequality: $p(8) + (p-1)(12) \\le 4096 \\implies 20p \\le 4108 \\implies p = \\lfloor 205.4 \\rfloor = 205$.",
  "commonMisconceptions": [
    "Using record pointer size (10 B) in an internal node instead of block pointer size (8 B).",
    "Forgetting that an internal node of order p has (p - 1) keys, not p keys."
  ],
  "estimatedSeconds": 120
}
```

**Adaptive Mastery & Spaced Repetition:**
- **Per-Topic Mastery Score (0–100%):** Weighted Bayesian/rolling blend of lesson completion (15%), lab checkpoint completion (25%), and timed/untimed assessment accuracy weighted by difficulty and recency (60%).
- **Spaced Repetition Scheduler:** Client-side **FSRS (Free Spaced Repetition Scheduler)** stored in IndexedDB schedules flashcards and previously missed questions at optimal memory-decay intervals—working 100% offline.
- **Prerequisite Gap Detector:** If a learner misses 2+ questions in `m10-l06` (Cost-Based Optimization), the dashboard surfaces a targeted 5-minute refresher link to `m09-l02` (B+ Tree Height) rather than generic retry loops.

---

## 10. Progressive Projects (10 End-to-End Engineering Projects)

Each project lives in `/projects/[slug]` with downloadable starter schemas, automated verification SQL test suites, milestone checklists, common-mistake warnings, and a structured grading rubric.

| # | Project Title | Level | Core Concepts Taught | Key Schema & Constraints | Milestones & Verification Scenarios | Common Mistakes & Rubric Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **P01** | **Library Management Database** | Beginner | ER→Relational mapping, PK/FK, `CHECK`, basic SQL, Views | `books`, `authors`, `book_authors`, `copies`, `members`, `loans`, `fines` | M1: ER diagram; M2: DDL + constraints; M3: Overdue report view; M4: Prevent borrowing >5 active books. Test: duplicate ISBN, invalid return date. | Conflating `Book` (title) with physical `Copy`; omitting M:N junction table. Rubric: 3NF compliance (30%), constraint enforcement (40%), query accuracy (30%). |
| **P02** | **Student Information System** | Beginner | Composite PKs, recursive prerequisites, `GROUP BY`/`HAVING`, GPA calculation | `students`, `courses`, `prerequisites`, `sections`, `enrollments` | M1: Schema + grade-point lookup; M2: Recursive prerequisite chain CTE; M3: Transcript & Dean's List query. Test: retake course highest-grade logic. | Counting failed/withdrawn credits in GPA; ignoring `NULL` grades in `AVG()`. Rubric: SQL correctness (40%), edge-case handling (30%), schema clarity (30%). |
| **P03** | **E-Commerce Database (AtlasMart Core)** | Intermediate | Normalization (3NF/BCNF), historical price snapshots, JSONB specs, Window Functions | `users`, `products`, `price_history`, `orders`, `order_items`, `payments` | M1: Normalize flat CSV; M2: Freeze unit price in `order_items`; M3: 7-day rolling revenue & top-3 per category. Test: price change after order placed. | Referencing live `products.price` for past orders (corrupts revenue history). Rubric: Anomaly freedom (30%), window SQL (40%), auditability (30%). |
| **P04** | **Hospital Management System** | Intermediate | Temporal constraints, Row-Level Security (RLS), Audit Triggers, Role separation | `patients`, `doctors`, `admissions`, `prescriptions`, `lab_results`, `audit_log` | M1: Schema + non-overlapping shift constraints; M2: Immutable `audit_log` trigger on prescription edits; M3: RLS policies per doctor. Test: unauthorized patient query. | Hard-deleting patient records instead of soft-delete/archiving; missing temporal checks (`discharge >= admit`). Rubric: Security/RLS (35%), triggers (35%), integrity (30%). |
| **P05** | **Railway Reservation System** | Intermediate | Concurrency control, `UNIQUE` seat invariants, TTL holds, Waitlist promotion | `trains`, `coaches`, `seats`, `bookings`, `seat_holds`, `waitlist` | M1: Multi-station segment model; M2: Atomic seat lock + expiry cleanup; M3: Waitlist FIFO auto-promotion on cancellation. Test: 2 concurrent users booking same seat. | Treating a train as a single A→B leg (fails intermediate station reuse); race condition in `SELECT` then `INSERT`. Rubric: Zero double-booking (45%), segment modeling (30%), SQL (25%). |
| **P06** | **Banking Double-Entry Transaction System** | Advanced | Double-entry ledger invariants, ACID, Idempotency keys, Isolation (`SERIALIZABLE`), Deadlock avoidance | `accounts`, `journal_entries`, `ledger_lines`, `idempotency_keys` | M1: Append-only double-entry schema ($\sum \text{debits} = \sum \text{credits}$); M2: Ordered-ID locking to prevent transfer deadlocks; M3: Idempotent retry handling. Test: duplicate API retry + simultaneous A→B & B→A transfers. | Storing mutable `balance` without ledger audit trail; locking accounts in unsorted order causing deadlock. Rubric: Ledger conservation (40%), idempotency (30%), deadlock safety (30%). |
| **P07** | **Social Network Database** | Advanced | Graph modeling in SQL, Fan-out-on-write vs Fan-out-on-read, Cursor pagination, Hotkey mitigation | `users`, `follows`, `posts`, `likes`, `feed_cache` | M1: Asymmetric graph schema; M2: Keyset (cursor) pagination vs slow `OFFSET`; M3: Benchmark celebrity fan-out trade-off. Test: mutual friends + 2nd-degree suggestions. | Using `OFFSET 100000` (O(N) scan) instead of keyset `(created_at, id)`; allowing self-follows. Rubric: Pagination performance (40%), graph queries (30%), scaling analysis (30%). |
| **P08** | **Database Performance Investigation** | Advanced | `EXPLAIN ANALYZE`, Composite indexing (Equality-Range-Sort), Covering indexes, Sargability, Vacuum | 100K-row slow *AtlasMart* database with 8 intentionally broken production queries | M1: Baseline latency & plan capture; M2: Diagnose all 8 bottlenecks (non-sargable `YEAR()`, wrong composite order, N+1, bloat); M3: Achieve $\ge 10\times$ speedup while keeping index size bounded. | Blindly indexing every single column (hurts writes & bloats RAM). Rubric: Verified `EXPLAIN` speedup (50%), minimal index overhead (30%), written root-cause report (20%). |
| **P09** | **Distributed Database Simulation** | Advanced | Consistent hashing, Leaderless Quorums ($R+W>N$), Vector clocks, Raft leader election | TypeScript/Python/Go local simulation harness with fault-injection network layer | M1: Consistent hash ring with virtual nodes; M2: Quorum KV store with read-repair; M3: Inject partition & verify stale vs linearizable reads. Test: node crash & rejoin. | Ignoring clock skew or failing to persist Raft `currentTerm`/`votedFor` before replying. Rubric: Fault-tolerance tests (50%), consistency proof (30%), code clarity (20%). |
| **P10** | **Capstone: Build a Mini Database Engine** | Capstone | Slotted pages, Disk Pager, LRU Buffer Pool, B+ Tree Index, Simple WAL, Basic SQL Parser/Executor | Standalone TypeScript, Go, Rust, Python, or C++ repository (inspired by CMU BusTub & `cstack/db_tutorial`) | M1: 4KB slotted-page file manager; M2: LRU buffer pool with pin/dirty bits; M3: Persistent B+ tree insert/search/range-scan; M4: Append-only WAL crash recovery; M5: Mini `SELECT/INSERT` REPL. | Skipping crash-recovery tests or leaking pinned frames in buffer pool. Rubric: Property-based B+ tree tests (35%), crash-recovery integrity (35%), architecture & docs (30%). |

---

## 11. Complete UI/UX & Page Architecture

### 11.1 Design Philosophy & UX Patterns Synthesized

Drawing structural lessons (never copying layouts or aesthetics) from the strongest technical education platforms:
- **Bartosz Ciechanowski:** First-principles progressive disclosure—every interactive diagram sits *directly beneath the paragraph posing the question*, never detached in a separate tab.
- **Sam Rose & PlanetScale:** Zero-jargon intuition before formal notation; concrete visual counters (disk I/O reads, page fill %, split frequency) embedded inline alongside prose.
- **Brilliant.org:** Micro-challenges every 2–3 minutes of reading so learners *predict* before seeing the answer.
- **Stripe Docs & MDN:** Persistent clean reading column (`65–72ch` optimal measure), live synchronized code/output split panes, high-contrast syntax highlighting, and rock-solid keyboard navigation.
- **Strict Anti-Clutter Rules:** No gratuitous glassmorphism, no excessive purple/neon gradients, no repetitive 3-column feature-card grids, no cluttered gamification popups. Whitespace, crisp 1px structural borders, data-dense tables, and purposeful typography carry the visual craft.

### 11.2 Complete Page & Route Architecture

| Route | Page Name | Core Layout & Interactive Capabilities |
| :--- | :--- | :--- |
| **`/`** | **Homepage & Onboarding** | Focused hero with live mini-query / B+ tree interactive teaser + **4-Track Onboarding Selector** (Beginner / University / GATE CS / Engineer) that customizes the user's starting roadmap without forcing sign-up. |
| **`/atlas`** | **Interactive Curriculum Atlas** | Interactive zoomable DAG of all 14 modules & 76 lessons (React Flow / SVG) with Track filters (`GATE`, `AKTU`, `Practical`, `Internals`), mastery progress halos, and prerequisite highlighting on hover. |
| **`/learn/[module]/[lesson]`** | **Miniature Interactive Book Reader** | 3-zone desktop layout: (Left) collapsible chapter outline & progress bar; (Center) `68ch` editorial reading pane with inline micro-labs, provenance badges, and prediction checkpoints; (Right, optional) sticky synchronized diagram/SQL scratchpad drawer. |
| **`/architecture`** | **DBMS Architecture Explorer** | Full-screen interactive Lab 20 tracing live SQL queries through Parser → Optimizer → Executor → Buffer Pool → Storage/WAL, acting as a visual index into the entire site. |
| **`/playground`** | **SQL Workspace & Benchmarks** | IDE-grade split workspace: collapsible Schema Inspector (left), CodeMirror 6 SQL editor with schema-aware autocomplete & engine switcher (`SQLite WASM` / `PGlite` / `DuckDB`) (top), tabbed Results Grid / Execution Plan Tree / Query History / Dataset Import-Export (bottom). |
| **`/labs`** & **`/labs/[lab-id]`** | **Virtual Laboratory Directory & Full-Screen Labs** | Filterable index of all 20 interactive labs; each lab opens in a distraction-free workspace with preset scenarios, step scrubber, telemetry HUD, and "Open Related Lesson" link. |
| **`/practice`** & **`/practice/gate`** | **Practice & Examination Center** | Filter by module, track, difficulty, and type (MCQ/MSQ/NAT/SQL/Debug); includes **Timed GATE Mock Mode** (countdown timer, virtual scientific calculator, question palette, post-exam misconception breakdown). |
| **`/projects`** & **`/projects/[slug]`** | **Progressive Project Workspace** | Project brief, interactive schema diagram, milestone tracker (saved locally in IndexedDB), starter SQL download/open-in-playground button, automated test runner, and self-assessment rubric. |
| **`/dashboard`** | **Personal Learning Dashboard** | Calm, data-dense overview: mastery heatmap by module, FSRS spaced-repetition due queue, prerequisite gap alerts, saved SQL snippets, and export/import local progress JSON (100% usable without login). |
| **`/glossary`** & **`/search`** | **Knowledge Search & Glossary** | Instant `Cmd/Ctrl + K` global command palette powered by **Pagefind** (full-text + `#heading` deep-links) + tiny **MiniSearch** fuzzy glossary lookup for DBMS terms, symbols ($\sigma, \pi, \bowtie$), and SQL keywords. |
| **`/notes`** | **Bookmarks, Notes & Revision System** | Highlight passages in any lesson, attach Markdown notes, tag concepts for exam revision, and export study sheets as clean print-ready Markdown/HTML. |

### 11.3 Themes, Typography, Responsive & WCAG 2.2 AA Accessibility

- **Three Reading-First Themes:**
  1. **Light (Studio Paper):** `#FAFAFA` canvas, `#FFFFFF` elevated surfaces, `#111827` primary ink, `#2563EB` structural accent.
  2. **Dark (Terminal Slate):** `#0D1117` canvas, `#161B22` surfaces, `#E6EDF3` primary ink, `#60A5FA` accent.
  3. **Reading / Sepia (Warm Book):** `#F4EFE6` parchment canvas, `#2C241B` warm charcoal ink—reduces eye strain during long exam/textbook study sessions.
- **Typography Scale:**
  - *UI & Headings:* `Inter` or `Plus Jakarta Sans` (crisp geometric clarity).
  - *Long-Form Reading Option:* Optional Serif toggle (`Newsreader` / `Source Serif 4`) for textbook-style reading.
  - *Code, SQL & Math Tables:* `JetBrains Mono` with tabular numerals (`font-variant-numeric: tabular-nums`) so execution times, LSNs, and row counts align vertically.
- **Responsive Breakpoints:**
  - *Desktop (`>= 1280px`):* Split-pane reader + sticky lab/SQL drawer; full multi-pane SQL IDE.
  - *Tablet (`768px–1279px`):* Collapsible sidebar + stacked interactive labs with touch-friendly controls (`>= 44×44px` hit targets).
  - *Mobile (`< 768px`):* Single-column reading flow, bottom-sheet SQL/Schema tabs, CodeMirror 6 native mobile touch editing, horizontal-scroll tables with sticky first column, and automatic 20K-row benchmark cap.
- **WCAG 2.2 AA Accessibility Mandate:**
  - Full keyboard operability (`Tab`, `Shift+Tab`, `Arrow` keys in React Flow diagrams, `Cmd/Ctrl+Enter` to run SQL, `Esc` to close drawers).
  - Screen-reader accessible tabular fallbacks (`sr-only` or toggleable "Text/Table View") for every graph/tree/timeline simulation.
  - `<MotionConfig reducedMotion="user">` globally enforced on all Motion animations.
  - Zero color-only status indicators; minimum `4.5:1` text contrast verified automatically in CI via `@axe-core/playwright`.

---

## 12. Recommended Technical Stack & Trade-Off Analysis

### 12.1 Symmetric Framework Comparison (Verified Dec 2026)

| Attribute | **Astro 5 (Recommended)** | Next.js 15 (App Router) | SvelteKit 2 (Svelte 5) | Docusaurus / Starlight |
| :--- | :--- | :--- | :--- | :--- |
| **License** | MIT | MIT (`@vercel/og` MPL-2.0) | MIT | Docusaurus: MIT; Starlight: Astro-based |
| **JS Overhead on Reading Pages** | **0 KB default** (Islands hydrate only on `client:visible`) | Highest (ships React + App Router runtime globally) | Low compiled Svelte output | Starlight: Minimal; Docusaurus: Heavier React shell |
| **MDX + Interactive Labs** | Native type-safe Content Collections (Zod) + React/Svelte islands | Native MDX + React (`"use client"` boundaries) | `mdsvex` (smaller diagram ecosystem than React) | Starlight: Astro islands; Docusaurus: React plugins |
| **WASM + Web Worker Support** | **Vite-native** (clean `.wasm` + Worker bundling) | Supported, heavier worker bundler config | Vite-native | Starlight: Vite-native; Docusaurus: Webpack |
| **Offline PWA Support** | **Strong** (`@vite-pwa/astro` MIT + Workbox) | Supported (Serwist) | Supported (Vite PWA) | Starlight: Strong + built-in Pagefind |
| **Bandwidth / Edge Fit** | Cloudflare acquired Astro in early 2026; seamless Cloudflare Pages/Workers edge fit | Best on Vercel (steep egress fees at scale) | Great across Cloudflare/Vercel | Static-friendly |

### 12.2 Final Recommended Stack (Essential vs. Optional)

| Layer | Essential Core Choice | License | Why Chosen (Trade-Offs) | Optional Enhancement |
| :--- | :--- | :--- | :--- | :--- |
| **Web Framework** | **Astro 5** + **React 19** Islands + **TypeScript** | MIT | Zero-JS encyclopedia reading speed + access to React Flow/CodeMirror ecosystem for labs. *Trade-off:* Cross-island state uses `nanostores` + IndexedDB instead of a single React Context. | Starlight plugin if docs-style sidebar chrome is preferred |
| **Styling & UI** | **Tailwind CSS v4** + **Radix UI** primitives | MIT | Accessible headless primitives (dialogs, tabs, tooltips) + crisp semantic CSS variables for 3 themes. | Custom print stylesheet (`@media print`) |
| **SQL Editor** | **CodeMirror 6** (`@codemirror/lang-sql`) | MIT | ~56 kB gzip vs Monaco's multi-MB footprint; vastly superior mobile touch keyboards & WCAG a11y (78/100 vs 58/100); clean multi-instance theming. | Custom schema-aware SQL linter extension |
| **Browser SQL Engines** | **SQLite WASM** (`@sqlite.org/sqlite-wasm`, `opfs-sahpool`) + lazy **PGlite** (`0.6.4`) + lazy **DuckDB-Wasm** (`1.32.0`) | Public Domain / Apache-2.0 / MIT | Covers SQLite, PostgreSQL (`EXPLAIN ANALYZE`, `pgvector`), and OLAP/Parquet without requiring `COOP`/`COEP` headers site-wide. | Remote read-only sandbox for Oracle/SQL Server dialect demos |
| **Visualizations** | **React Flow** + **ELKjs** + **Cytoscape.js** + **D3.js** + **Motion (`m` + `LazyMotion`)** + build-time **Mermaid** | MIT / ISC | Right tool per lab; pre-rendering Mermaid avoids shipping ~923 kB gzip to the browser. | Canvas2D/Konva fallback only if >1,000 animated nodes needed |
| **Search** | **Pagefind** (primary) + **MiniSearch** (glossary autocomplete) | MIT | Zero-backend, offline-compatible, ~50–122 KB per search, `#heading` deep-links; MiniSearch adds instant fuzzy typo tolerance for glossary terms. | None needed (avoid paid/hosted search servers) |
| **Local Persistence & PWA** | **Dexie.js** (IndexedDB) + **`@vite-pwa/astro`** (Workbox) | Apache-2.0 / MIT | Full offline progress, notes, flashcards, and cached WASM assets; zero mandatory login. | Export/Import encrypted JSON backup |
| **Cloud Auth & Sync (Optional)** | **Supabase** (PostgreSQL + Auth + RLS) *or* **Better Auth + Turso** | Apache-2.0 / MIT | Completely optional—core platform works 100% anonymously offline. Supabase free tier gives 50K MAU + 500 MB PG; Turso gives 5 GB free. | Self-hosted PocketBase (MIT) for university deployments |
| **Testing & QA** | **Vitest 5** + **`fast-check`** + **Playwright** + **`@axe-core/playwright`** | MIT / MPL-2.0 (dev-only) | Property-based testing guarantees mathematical correctness of B+ trees, normalization, and serializability; automated WCAG CI checks. | Visual regression snapshots |
| **Hosting & CDN** | **Cloudflare Pages / Workers with Static Assets** | Free / \$5/mo Paid | **Unlimited free bandwidth** eliminates egress cost risk when serving multi-MB WASM binaries & PWA caches (unlike Vercel's 100 GB free / high overage fees). | Custom `_headers` for isolated sandbox routes |

**Revisit Triggers (When to Flip Architecture Decisions):**
- *Switch to server-backed SQL execution* ONLY if learners demand multi-session real PostgreSQL `SELECT ... FOR UPDATE` locking (beyond the deterministic simulator) — add an optional Docker/Fly.io ephemeral backend strictly for that advanced lab.
- *Enable site-wide `COOP`/`COEP`* ONLY if multi-threaded DuckDB-Wasm (`coi`) becomes mandatory — prefer scoping headers to `/labs/olap-multi/*` using `COEP: credentialless` once Safari parity is verified.

---

## 13. Database Schema & System Architecture

### 13.1 High-Level System Architecture

```mermaid
flowchart TB
    CDN["Cloudflare Edge CDN (Static HTML, MDX, Pre-rendered SVGs, Pagefind Chunks, WASM Binaries)"]
    SW["Service Worker (@vite-pwa/astro + Workbox App Shell & WASM Cache)"]
    SHELL["Astro 5 Static Reading Shell (0 KB JS Default)"]
    ISLANDS["React 19 Lazy Islands (CodeMirror 6, React Flow, Cytoscape, D3, Motion)"]
    WORKERS["Dedicated Web Workers (Timeout-Guarded Sandbox)"]
    SQLITE["SQLite WASM (opfs-sahpool) — Default Engine"]
    PGLITE["PGlite WASM (idb://) — Lazy PostgreSQL + pgvector"]
    DUCKDB["DuckDB-Wasm (eh) — Lazy OLAP / Parquet"]
    SIM["Pure TS Deterministic Simulation Kernels (B+ Tree, FD, 2PL, MVCC, ARIES, Raft)"]
    LOCAL["Local Browser Storage: OPFS + Dexie.js (IndexedDB)"]
    CLOUD["Optional Cloud Sync (Supabase PostgreSQL + Auth + RLS)"]

    CDN --> SW
    SW --> SHELL
    SHELL --> ISLANDS
    ISLANDS --> WORKERS
    WORKERS --> SQLITE
    WORKERS --> PGLITE
    WORKERS --> DUCKDB
    ISLANDS --> SIM
    SQLITE --> LOCAL
    PGLITE --> LOCAL
    ISLANDS --> LOCAL
    LOCAL -. "Opt-in Delta Sync" .-> CLOUD
```

### 13.2 Client-Side Offline Schema (Dexie.js / IndexedDB)

All user learning state lives locally first with zero account requirement:

```typescript
// src/lib/storage/db.ts (Dexie.js Schema v1)
db.version(1).stores({
  preferences: "id",                                      // theme, font, activeTrack, sqlEngine
  lessonProgress: "lessonId, module, status, updatedAt",  // status: 'not_started' | 'reading' | 'completed'
  labCheckpoints: "[labId+checkpointId], labId, passedAt",
  questionAttempts: "++id, questionId, module, isCorrect, attemptedAt",
  fsrsCards: "cardId, module, dueDate, state",            // FSRS spaced repetition state (stability, difficulty, reps)
  bookmarks: "++id, lessonId, headingSlug, createdAt",
  notes: "id, lessonId, updatedAt, *tags",                // Markdown personal notes
  sqlSnippets: "id, datasetSlug, engine, title, updatedAt",
  projectMilestones: "[projectId+milestoneId], projectId, completedAt",
  syncOutbox: "++id, table, recordId, op, createdAt"      // Pending changes when cloud sync is enabled
});
```

### 13.3 Optional Cloud Sync Schema (PostgreSQL / Supabase with RLS)

When a user opts into cross-device sync, the backend mirrors only user progress and notes (never storing arbitrary user database dumps):

```sql
CREATE TABLE user_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  active_track TEXT NOT NULL DEFAULT 'ACADEMIC'
    CHECK (active_track IN ('ACADEMIC', 'EXAM_GATE', 'PRACTICAL', 'INTERNALS')),
  theme TEXT NOT NULL DEFAULT 'light' CHECK (theme IN ('light', 'dark', 'sepia')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE lesson_progress (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('not_started', 'reading', 'completed')),
  mastery_score SMALLINT NOT NULL DEFAULT 0 CHECK (mastery_score BETWEEN 0 AND 100),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE fsrs_cards (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  card_id TEXT NOT NULL,
  due_at TIMESTAMPTZ NOT NULL,
  stability DOUBLE PRECISION NOT NULL,
  difficulty DOUBLE PRECISION NOT NULL,
  reps INTEGER NOT NULL DEFAULT 0,
  lapses INTEGER NOT NULL DEFAULT 0,
  state SMALLINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, card_id)
);

CREATE TABLE user_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL,
  content_md TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enforce strict Row-Level Security on every table
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE fsrs_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own progress"
  ON lesson_progress FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
-- (Apply identical auth.uid() = user_id policies to user_profiles, fsrs_cards, user_notes)
```

---

## 14. Implementation Phases & Milestones

| Phase | Scope & Core Deliverables | Concrete Exit Gate (Verification Criteria) |
| :--- | :--- | :--- |
| **Phase 0: Foundation & Contracts** | Astro 5 + React 19 + Tailwind v4 + TypeScript monorepo; Zod Content Collection schemas; 3-theme design tokens; Dexie.js store; CI pipeline (Vitest, Playwright, axe-core, Pagefind); Cloudflare Pages deployment. | Empty shell deploys to Cloudflare with 100 Lighthouse Performance/A11y, dark/light/sepia themes passing WCAG AA, and CI green. |
| **Phase 1: Core Engine & SQL Playground** | Web Worker harness for SQLite WASM (`opfs-sahpool`) + lazy PGlite + CodeMirror 6 SQL editor + Schema Inspector + Virtualized Results Grid + 8 verified SQL practice datasets + Safe 3-dataset Auto-Grader + Modules 01–06 lessons. | All 8 datasets load cleanly offline; infinite query timeout kills & respawns worker in `<200ms`; CI executes 100% of MDX SQL snippets with 0 failures. |
| **Phase 2: Conceptual, Algebra & Indexing Labs (Labs 01–08)** | Build deterministic TS kernels + UIs for ER Builder, Relational Algebra, SQL Flow, Join Animator, FD/Closure, Normalization/Chase, B/B+ Tree, and Extendible/Linear Hashing + Modules 07–09 lessons. | `fast-check` property tests pass 1,000+ randomized trials for B+ tree balance, FD closure, and Chase losslessness; keyboard navigation passes on all 8 labs. |
| **Phase 3: Concurrency, Recovery & Distributed Labs (Labs 09–20)** | Build Transaction Timeline, Hermitage Isolation Anomalies, Precedence Graph, 2PL/Deadlock, MVCC/Vacuum/HOT, ARIES WAL Crash Recovery, PGlite `EXPLAIN` Tree, Index Benchmark, Slotted Page/Buffer/LSM, Replication/Sharding, Quorum/Raft CAP, Architecture Explorer + DuckDB-Wasm OLAP + Modules 10–14. | All 20 labs operate 100% offline with zero console errors; iOS Safari memory smoke test stays below 150 MB peak heap on default presets. |
| **Phase 4: Practice Center, GATE Prep, Projects & Mastery** | 17-format Practice Engine, Timed GATE Mock Exam UI, FSRS Spaced Repetition, Prerequisite Gap Detector, all 10 Project Workspaces with verification test suites, Bookmarks/Notes, and optional Supabase sync. | 500+ original verified questions pass schema & solution-consistency checks; GATE mock timer/scoring/NAT tolerances verified via E2E tests. |
| **Phase 5: Audit, Hardening & Public Launch** | Full curriculum coverage audit against Section 18 matrix, `@axe-core/playwright` zero-violation sweep across all routes, offline PWA airplane-mode test, mobile touch audit, and public open-source release. | Zero critical/serious axe violations; full airplane-mode lesson + SQLite + lab execution passes on Chrome, Firefox, and Safari. |

---

## 15. Testing & Verification Framework

No content or simulator ships without passing automated and peer-reviewed quality gates:

1. **Mathematical & Algorithmic Property Testing (`fast-check` + Vitest):**
   - *B+ Tree Kernel:* For any random sequence of 500 inserts & deletes, assert: (a) all leaves at identical depth, (b) every non-root node satisfies $\lceil m/2 \rceil - 1 \le \text{keys} \le m - 1$, (c) leaf linked-list traversal equals sorted ground-truth array.
   - *FD & Normalization Kernel:* Assert attribute closure soundness/completeness, canonical cover equivalence ($F^+ = F_c^+$), and Chase algorithm agreement with explicit natural-join row tests.
   - *Serializability & Lock Kernel:* Assert precedence graph acyclicity $\iff$ topological serial order exists; assert Strict 2PL never generates non-strict or non-conflict-serializable schedules.
   - *ARIES Recovery Kernel:* Inject crashes at arbitrary LSNs (including mid-recovery) and assert final recovered disk state equals the exact serial effect of all committed transactions.
2. **Automated SQL Corpus CI Runner:**
   - Every SQL code block in `src/content/lessons/**/*.mdx` and every SQL question solution in `src/data/questions/*.json` is extracted and executed automatically in CI against SQLite WASM and PGlite to guarantee **zero broken queries or dialect mismatches**.
3. **Cross-Browser & Accessibility CI (`Playwright` + `@axe-core/playwright`):**
   - E2E tests run on Chromium, Firefox, and WebKit verifying offline Service Worker activation, OPFS persistence, worker timeout recovery, keyboard-only lab operation, and zero WCAG 2.2 AA `axe-core` violations.
4. **Performance & Mobile Memory Budgets:**
   - Reading pages: `< 50 KB` total JS transferred, LCP `< 1.2s`.
   - Mobile WebKit WASM budget: default datasets capped so combined JS + WASM heap stays `< 150 MB`.
5. **Pedagogical & Technical Review Checklist:**
   - Every lesson reviewed from 4 personas: *Beginner* (no undefined jargon), *GATE Aspirant* (exact formulas & edge cases), *DB Engineer* (accurate PG/MySQL/SQLite behavior), and *Educator* (satisfies the 10-Question First-Principles Lens & provenance badge accuracy).

---

## 16. Research Sources with Direct Links

### 16.1 University Curricula, NPTEL & GATE CS
- **CMU 15-445/645 (Fall 2025):** [Lecture #01 YouTube](https://www.youtube.com/watch?v=7NPIENPr-zk) | [CMU Online Index](https://fanpu.io/cmu-online/)
- **CMU 15-721 (Advanced DB Systems):** [Spring 2023 Syllabus](https://15721.courses.cs.cmu.edu/spring2023/syllabus.html)
- **UC Berkeley CS 186:** [CS 186 Home (Fall 2026)](https://cs186berkeley.net/) | [Spring 2026 Syllabus](https://cs186berkeley.net/sp26/syllabus/)
- **MIT 6.5830 / 6.5831 (Spring 2026):** [Syllabus](https://dsg.csail.mit.edu/6.5830/syllabus.php) | [Schedule](https://dsg.csail.mit.edu/6.5830/sched.php)
- **Stanford CS 145 & CS 245:** [CS 145 Archive](https://cs145-fa20.github.io/) | [Stanford Online CS 145](https://online.stanford.edu/courses/cs145-introduction-big-data-systems) | [CS 245 Official Site](https://cs245.stanford.edu/)
- **IIT / NPTEL:** [IIT Kharagpur DBMS (106105175)](https://nptel.ac.in/courses/106105175) | [IIT Madras Intro to DB Systems (106106220)](https://nptel.ac.in/courses/106106220) | [NPTEL CC BY-NC-SA Archive (106106095)](https://nptel.ac.in/courses/106106095)
- **AKTU B.Tech CSE (`BCS501`):** [Syllabus Reference Mirror](https://www.universityacademy.in/item/aktu-database-management-system-bcs501-syllabus)
- **GATE CS 2026 Official Syllabus & Weightage:** [IIT Guwahati GATE 2026 CS Syllabus PDF](https://gate2026.iitg.ac.in/doc/GATE2026_Syllabus/CS_2026_Syllabus.pdf) | [Made Easy 2026 Analysis](https://www.madeeasy.in/blog/gate-computer-science-paper) | [GeeksforGeeks Weightage](https://www.geeksforgeeks.org/gate/subject-wise-weightage-for-gate-cs/)

### 16.2 Foundational Textbooks & Landmark Research Papers
- **Elmasri & Navathe (7th Ed.):** [Pearson Listing](https://www.pearson.com/store/p/fundamentals-of-database-systems/P200000003546/9780133970777)
- **Ramakrishnan & Gehrke (3rd Ed.):** [UW-Madison Official Book Page](https://pages.cs.wisc.edu/~dbbook/)
- **Garcia-Molina, Ullman & Widom (2nd Ed.):** [Pearson Listing](https://www.pearson.com/en-gb/subject-catalog/p/Ullman-Database-Systems-Pearson-New-International-Edition-The-Complete-Book-2nd-Edition/P200000004265/9781292037301)
- **Kleppmann & Riccomini (*DDIA* 2nd Ed., Feb 2026):** [O'Reilly Page](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/)
- **Alex Petrov (*Database Internals*, 2019):** [O'Reilly Page](https://www.oreilly.com/library/view/database-internals/9781492040330/)
- **Hellerstein, Stonebraker & Hamilton (2007):** [*Architecture of a Database System* (UC Berkeley PDF)](https://db.cs.berkeley.edu/papers/fntdb07-architecture.pdf)
- **Codd (1970):** [*A Relational Model of Data for Large Shared Data Banks* (UPenn PDF)](https://www.engineering.upenn.edu/~zives/03f/cis550/codd.pdf)
- **Chen (1976), Gray et al. (1975/76), Mohan ARIES (1992), Berenson et al. (1995):** [Berkeley Red Book Bibliography](https://redbook.cs.berkeley.edu/bib1.html) | [Jim Gray Papers Summary (arXiv:2310.04601)](https://arxiv.org/pdf/2310.04601) | [UW-Madison CS764 Paper Summaries](https://pages.cs.wisc.edu/~zuyu/summaries/cs764/)
- **DeCandia et al. (2007):** [*Dynamo: Amazon's Highly Available Key-Value Store* (PDF)](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf)
- **Corbett et al. (2012):** [*Spanner: Google's Globally-Distributed Database* (USENIX OSDI PDF)](https://www.usenix.org/system/files/conference/osdi12/osdi12-final-16.pdf)
- **Pavlo / H-Store (2013) & LSM-Tree (O'Neil 1996 ref):** [Andy Pavlo PhD Dissertation (CMU PDF)](https://www.cs.cmu.edu/~pavlo/papers/pavlo-dissertation2013.pdf)

### 16.3 Official Database Documentation & Engineering Case Studies
- **PostgreSQL 19.0:** [Docs](https://www.postgresql.org/docs/current/index.html) | [Routine Vacuuming](https://www.postgresql.org/docs/current/routine-vacuuming.html) | [HOT Updates](https://www.postgresql.org/docs/current/storage-hot.html) | [License](https://www.postgresql.org/about/licence/)
- **MySQL 8.4 LTS:** [8.4 RefMan PDF](https://downloads.mysql.com/docs/refman-8.4-en.pdf) | [HTML Manual](https://dev.mysql.com/doc/refman/8.2/en/)
- **SQLite 3:** [Docs](https://www.sqlite.org/docs.html) | [Architecture](https://www.sqlite.org/arch.html) | [Copyright/Public Domain](https://www.sqlite.org/copyright.html)
- **Oracle, MongoDB & SQL Server:** [Oracle 21c Concepts](https://docs.oracle.com/en/database/oracle/oracle-database/21/cncpt/introduction-to-oracle-database.html) | [MongoDB Licensing](https://www.mongodb.com/legal/licensing/community-edition) | [Microsoft SQL Server 2025 Docs](https://learn.microsoft.com/en-us/sql/?view=sql-server-ver17)
- **Engineering Blogs & Papers:** [Amazon Aurora SIGMOD 2017 PDF](https://pages.cs.wisc.edu/~yxy/cs764-f20/papers/aurora-sigmod-17.pdf) | [Meta TAO USENIX ATC 2013 PDF](https://files.usenix.org/s3fs-public/cdn/atc13-bronson.pdf) | [Meta MyRocks (2016)](https://engineering.fb.com/2016/08/31/core-infra/myrocks-a-space-and-write-optimized-mysql-database/) | [Uber Docstore (2024)](https://www.uber.com/in/en/blog/how-uber-serves-over-40-million-reads-per-second-using-an-integrated-cache/) | [Netflix Active-Active (2013)](https://netflixtechblog.com/active-active-for-multi-regional-resiliency-c47719f6685b) | [Netflix CockroachDB (2023)](https://www.cockroachlabs.com/blog/persistence-as-a-service-at-netflix/) | [Discord Trillions of Messages (2023)](https://discord.com/blog/how-discord-stores-trillions-of-messages) | [Stripe Ledger (2024)](https://stripe.com/blog/ledger-stripe-system-for-tracking-and-validating-money-movement) | [Stripe Idempotency (2017)](https://stripe.com/blog/idempotency) | [Square Books (2019)](https://developer.squareup.com/blog/books-an-immutable-double-entry-accounting-database-service/)

### 16.4 WASM SQL Engines, Visualizers & Frontend Architecture
- **WASM Engines:** [Official SQLite WASM](https://github.com/sqlite/sqlite-wasm) | [SQLite WASM Persistence Docs](https://sqlite.org/wasm/doc/trunk/persistence.md) | [`sql.js`](https://github.com/sql-js/sql.js/) | [DuckDB-Wasm](https://github.com/duckdb/duckdb-wasm) | [DuckDB OPFS Blog (Sep 2026)](https://duckdb.org/2026/09/18/opfs-wasm) | [PGlite](https://github.com/electric-sql/pglite) | [`pglite-pgvector`](https://www.npmjs.com/package/@electric-sql/pglite-pgvector?activeTab=dependencies)
- **Visualizers & Open-Source DBs:** [RelaX Relational Algebra](https://github.com/dbis-uibk/relax) | [USFCA Visualizations Fork](https://chalmersgu-data-structure-courses.github.io/visualization/) | [CMU BusTub](https://github.com/cmu-db/bustub) | [Hermitage](https://github.com/ept/hermitage) | [Jepsen](https://github.com/jepsen-io/jepsen) | [`cstack/db_tutorial`](https://github.com/cstack/db_tutorial) | [PlanetScale B-Trees](https://planetscale.com/blog/btrees-and-database-indexes) | [Use The Index, Luke](https://use-the-index-luke.com/)
- **Frontend, Search, Storage & UX:** [Astro Docs](https://docs.astro.build/en/reference/configuration-reference/) | [`@vite-pwa/astro`](https://github.com/vite-pwa/astro) | [React Flow Accessibility](https://reactflow.dev/learn/advanced-use/accessibility) | [Cytoscape.js](https://js.cytoscape.org/) | [D3 License](https://github.com/d3/d3/blob/main/LICENSE) | [Motion Docs](https://motion.dev/docs/gsap-vs-motion) | [Dexie.js](https://github.com/dexie/Dexie.js/) | [WebKit Storage Policy](https://webkit.org/blog/14403/updates-to-storage-policy/) | [COOP/COEP Guide](https://web.dev/articles/coop-coep) | [Bartosz Ciechanowski](https://ciechanow.ski/mechanical-watch/)

---

## 17. Licensing & Asset Registry

| Component / Asset | License (SPDX) | Usage Policy in DBMS Universe |
| :--- | :--- | :--- |
| **Platform Source Code (DBMS Universe)** | **MIT** (recommended) | Open-source web app, simulation kernels, and UI components |
| **Authored Lessons, Diagrams, Datasets & Original Questions** | **CC BY-SA 4.0** (recommended) | Open educational resource; zero copied proprietary textbooks or PYQ banks |
| **Astro 5, React 19, Tailwind CSS, CodeMirror 6, React Flow Core, Cytoscape.js, Motion, Mermaid, MiniSearch, Pagefind, DuckDB-Wasm, Vitest, Playwright, `fast-check`, `@vite-pwa/astro`** | **MIT** | Permissive; retain copyright notices in `THIRD_PARTY_NOTICES.md` |
| **D3.js** | **ISC** | Permissive MIT-equivalent |
| **Official SQLite WASM (`@sqlite.org/sqlite-wasm`)** | **Public Domain** (C core) / **Apache-2.0** (npm ESM) | Permissive; include Apache-2.0 notice |
| **PGlite (`@electric-sql/pglite`), Dexie.js, Supabase** | **Apache-2.0** (PGlite dual PostgreSQL License) | Permissive; do not bundle paid Dexie Cloud |
| **`@axe-core/playwright`** | **MPL-2.0** | Dev/CI testing dependency only (never bundled in production client) |
| **Textbooks (Silberschatz, Elmasri, Ramakrishnan, DDIA, Petrov) & Commercial Sites (LeetCode, DataLemur, Oracle, SQL Server)** | **All Rights Reserved / Proprietary** | Cite concepts and link externally ONLY; never reproduce text, figures, or questions |
| **NPTEL Course Materials** | **CC BY-NC-SA** | Reference syllabus/links only (do not embed NC-licensed media if platform allows commercial reuse) |

---

## 18. Curriculum Coverage Matrix

| Module | Core Topics Covered | Tracks | Visuals / Diagrams | Interactive Labs | Practice Datasets | Assessment Types | Projects | Primary References |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **M01** | File Systems vs DBMS, History, 3-Schema, Data Independence, Architecture | `AC`, `GT`, `PR` | 3-Schema SVG, Architecture Flow | Lab 20 | `atlasmart_db` | MCQ, Conceptual | — | Silberschatz Ch.1, Codd 1970, Hellerstein 2007 |
| **M02** | ER/EER, Weak Entities, Cardinality, Specialization, ER→Relational | `AC`, `GT`, `PR` | Chen & Crow's Foot SVGs | Lab 01 | `library_db`, `atlasmart_db` | ER Design, MCQ, NAT (min tables) | P01 | Chen 1976, Elmasri Ch.3–4, GATE Sec.9 |
| **M03** | Relational Model, Keys, Integrity Constraints, 3VL `NULL`, Codd Rules | `AC`, `GT`, `PR` | Key Hierarchy, FK Cascade SVG | Lab 01 | `bank_db`, `atlasmart_db` | MCQ, MSQ, Conceptual | P01, P02 | Codd 1970, Silberschatz Ch.2 |
| **M04** | Relational Algebra ($\sigma,\pi,\bowtie,\div,\rho$), TRC, DRC, Equivalence | `AC`, `GT` | Operator Trees, Division Venn | Lab 02 | `university_db` | MCQ, MSQ, Output Prediction | — | Ramakrishnan Ch.4, RelaX, GATE Sec.9 |
| **M05** | SQL Execution Order, DDL, Joins, `GROUP BY`/`HAVING`, Subqueries, `NULL` | `AC`, `GT`, `PR` | Logical Flow Pipeline, Join Diagrams | Lab 03, Lab 04 | `atlasmart_db`, `university_db`, `library_db` | SQL Coding, Debug, Output Prediction | P01, P02 | SQLite 3 Docs, PostgreSQL 19 Docs |
| **M06** | Views, Materialized Views, CTEs, Recursive CTEs, Window Functions, Triggers, JSONB | `PR`, `AC` | Window Frame SVG, Recursive Tree | Lab 03 | `atlasmart_db`, `social_db`, `hospital_db` | SQL Coding, Debug, Interview | P02, P03, P04 | PostgreSQL 19 Docs, pgexercises patterns |
| **M07** | FDs, Armstrong's Axioms, Closure, Canonical Cover, 1NF–5NF, BCNF, Chase | `AC`, `GT`, `PR` | FD Graph, Chase Tableau | Lab 05, Lab 06 | `atlasmart_db` | NAT, MCQ, MSQ, Norm Exercises | P03 | Silberschatz Ch.7, Elmasri Ch.14–15, AKTU Unit III |
| **M08** | Storage Hierarchy, Heap/Sorted Files, Slotted Pages, TOAST, Buffer Pool (LRU-K) | `AC`, `GT`, `IN` | Slotted Page Byte Map, Buffer Frames | Lab 17 | — | NAT (block/bfr math), MCQ | P10 | CMU 15-445, Petrov Ch.1–3, MIT 6.5830 |
| **M09** | Dense/Sparse, B/B+ Trees, Extendible/Linear Hashing, Composite Indexes, LSM-Trees | `AC`, `GT`, `PR`, `IN` | B+ Tree Split, Hash Ring, LSM Levels | Lab 07, Lab 08, Lab 16, Lab 17 | `atlasmart_db` (50K) | NAT (order/height/I/O), SQL Plan | P08, P10 | O'Neil 1996, PlanetScale, Use The Index Luke, Meta MyRocks |
| **M10** | Query Pipeline, External Sort, Join Algos, Vectorized Exec, Cost Optimizer, `EXPLAIN` | `AC`, `PR`, `IN` | Plan Trees, Join Cost Curves | Lab 04, Lab 15 | `atlasmart_db`, `railgrid_db` | NAT (join I/O), Plan Tuning | P08 | CMU 15-445, Berkeley CS 186, PostgreSQL `EXPLAIN` |
| **M11** | ACID, Serializability, Precedence Graph, Recoverability, ANSI vs Hermitage, 2PL, Deadlocks, OCC, MVCC/SSI/HOT | `AC`, `GT`, `PR`, `IN` | Precedence/Wait-For Graphs, MVCC Chains | Lab 09, Lab 10, Lab 11, Lab 12, Lab 13 | `bank_db`, `railgrid_db`, `hospital_db` | Schedule Problems, MCQ, MSQ, Case Study | P05, P06 | Gray 1975, Berenson 1995, Hermitage, PG 19 MVCC/HOT, Uber 2016 |
| **M12** | Failure Taxonomy, Steal/No-Force, WAL, LSNs, Checkpointing, ARIES (Analysis/Redo/Undo/CLR) | `AC`, `GT`, `IN` | WAL+Buffer+Disk Sync View | Lab 14 | `bank_db` | Schedule/Log Trace, MCQ, Conceptual | P10 | Mohan ARIES 1992, CMU 15-445, AKTU Unit IV |
| **M13** | RBAC, RLS, SQLi, OLTP vs OLAP, Warehouses, NoSQL (KV/Doc/Col/Graph), Vector DBs (HNSW) | `PR`, `AC`, `IN` | Row vs Columnar SVG, HNSW Graph | Lab 15 (DuckDB / `pgvector`) | `hospital_db`, `social_db`, `swiftbite_db` | SQL Coding, Case Study, Interview | P04, P07 | DuckDB Docs, `pglite-pgvector`, Meta TAO, Discord 2023 |
| **M14** | Replication, Sharding, Consistent Hashing, CAP/PACELC, 2PC, Raft/Paxos, Saga, Aurora/Spanner, Tuning | `PR`, `IN` | Hash Ring, Raft Term Timeline | Lab 18, Lab 19 | `social_db`, `swiftbite_db` | Case Study, System Design, Interview | P09 | DDIA 2nd Ed (2026), Spanner 2012, Aurora 2017, Dynamo 2007, Netflix/Stripe |

*(Track Legend: `AC` = Academic, `GT` = GATE/Exam, `PR` = Practical Eng, `IN` = Advanced Internals)*

---

## 19. Known Limitations & Unresolved Research Questions

### 19.1 Verified Technical Limitations
1. **Browser WASM Multi-Session Locking:** Neither SQLite WASM (`opfs-sahpool`), `sql.js`, DuckDB-Wasm, nor PGlite (`0.6.4`) supports true multi-connection concurrent blocking locks across two simultaneous sessions inside a single browser tab. Labs 09–13 *must* rely on our deterministic TypeScript concurrency simulator (clearly labeled `[PEDAGOGICAL SIMULATION]`) unless an optional remote PostgreSQL backend is added later.
2. **iOS Safari WASM Memory & 7-Day Storage Eviction:** WebAssembly linear memory cannot shrink once allocated, and iOS Safari silently reloads tabs when memory spikes (`~150–512 MB`). Additionally, WebKit's 7-day ITP eviction can clear IndexedDB/OPFS in non-PWA browser tabs after 7 days of inactivity—requiring prominent "Install as PWA" + "Export Progress JSON" affordances.
3. **DuckDB-Wasm OPFS & Bundle Footprint:** DuckDB-Wasm (`~4.2–6.4 MB` compressed + autoloaded extensions) is too heavy for initial page load and had an OPFS canonicalization bug in `1.33.1-dev57.0`—it must remain strictly lazy-loaded on OLAP routes and pinned to a verified stable release (`1.32.0` or verified successor).
4. **Non-WASM Proprietary Dialects (Oracle PL/SQL & T-SQL):** Oracle Database and Microsoft SQL Server cannot run in browser WASM. Lessons referencing Oracle/SQL Server specifics (e.g., AKTU Unit V Oracle case study) will use verified documentation comparisons and clearly labeled syntax comparison tables rather than fake execution.

### 19.2 Unresolved Research Questions to Validate in Phase 0
- **Safari `COEP: credentialless` Parity:** Verify current 2026/2027 Safari support for `Cross-Origin-Embedder-Policy: credentialless` before ever enabling multi-threaded `SharedArrayBuffer` bundles on any route.
- **DuckDB-Wasm Browser `vss` / `TRIGGER` Support:** Verify directly in a Phase 0 browser test whether DuckDB-Wasm stable supports the `vss` vector extension (until verified, keep Vector DB labs exclusively on PGlite + `@electric-sql/pglite-pgvector`).
- **Official Upstream Licenses for External Reference Tools:** Before linking or adapting any code patterns from `ept/hermitage` or `pgexercises.com`, verify their upstream `LICENSE` files; write all DBMS Universe Hermitage-inspired anomaly presets and SQL exercises 100% from scratch.
- **Exact `aktu.ac.in` Official PDF Link:** Replace the third-party AKTU `BCS501` syllabus mirror link in the bibliography with the canonical `aktu.ac.in` PDF URL once directly retrievable.

---

## 20. Final Development Instructions for an Autonomous Coding Agent

Use this section as the exact execution specification to scaffold, build, test, and verify **DBMS Universe**.

### 20.1 Target Repository Structure

```text
dbms-universe/
├── astro.config.mjs                # Astro 5 + React + MDX + Tailwind v4 + @vite-pwa/astro
├── public/
│   ├── _headers                    # Cloudflare Pages headers (cache immutable WASM; avoid global COOP/COEP)
│   └── datasets/                   # Verified .sql seed files for all 8 practice databases
├── src/
│   ├── content/
│   │   ├── config.ts               # Zod schemas for lessons, glossary, projects, case-studies
│   │   ├── lessons/m01..m14/       # 76 MDX miniature interactive books
│   │   ├── projects/p01..p10/      # 10 progressive project specs + rubrics
│   │   └── glossary/               # Canonical DBMS terms & symbols
│   ├── engines/                    # PURE TypeScript, zero-DOM, 100% unit & property-tested
│   │   ├── sql/                    # Worker wrappers: sqlite-opfs.worker.ts, pglite.worker.ts, duckdb.worker.ts, grader.ts
│   │   ├── er-compiler/            # ER/EER -> Normalized Relational Schema + DDL
│   │   ├── rel-algebra/            # Parser, AST, optimizer, set/bag evaluator
│   │   ├── normalization/          # FD closure, candidate keys, canonical cover, Chase lossless test
│   │   ├── storage/                # B/B+ tree, Extendible/Linear Hash, Slotted Page, Buffer Pool (LRU/Clock/LRU-K), LSM-Tree
│   │   ├── concurrency/            # Schedule interleaver, Precedence Graph, 2PL/Deadlock, Hermitage, MVCC/HOT, ARIES WAL
│   │   └── distributed/            # Consistent Hashing, Quorum/CAP, Raft discrete-event engine
│   ├── components/
│   │   ├── labs/                   # 20 React 19 islands wrapping src/engines/*
│   │   ├── playground/             # CodeMirror 6 editor, SchemaInspector, VirtualResultGrid, PlanTree
│   │   ├── practice/               # 17-format QuestionRenderer, GateMockTimer, FsrsReview
│   │   └── ui/                     # Radix primitives, ThemeToggle (light/dark/sepia), ProvenanceBadge
│   ├── data/questions/             # Original JSON question banks (validated against QuestionSchema)
│   ├── lib/storage/                # Dexie.js IndexedDB store + optional Supabase sync adapter
│   └── pages/                      # /, /atlas, /learn/[...slug], /architecture, /playground, /labs/[id], /practice, /projects/[slug], /dashboard, /glossary, /notes
├── tests/
│   ├── unit/                       # Vitest + fast-check property suites for src/engines/*
│   ├── sql-corpus/                 # Extracts & executes every MDX SQL snippet + question solution
│   └── e2e/                        # Playwright + @axe-core/playwright WCAG 2.2 AA & offline PWA tests
└── THIRD_PARTY_NOTICES.md          # Generated SPDX license attributions
```

### 20.2 Core Pinned Dependencies

- **Framework & Styling:** `astro@^5`, `@astrojs/react`, `@astrojs/mdx`, `react@^19`, `tailwindcss@^4`, `@vite-pwa/astro`, `nanostores`, `zod`
- **SQL & WASM:** `@sqlite.org/sqlite-wasm`, `@electric-sql/pglite`, `@electric-sql/pglite-pgvector`, `@duckdb/duckdb-wasm@1.32.0`
- **Editor & Visuals:** `codemirror`, `@codemirror/lang-sql`, `@xyflow/react`, `elkjs`, `cytoscape`, `d3`, `motion`, `mermaid` (build-time remark/rehype plugin ONLY)
- **Search & Storage:** `pagefind`, `minisearch`, `dexie`
- **Testing:** `vitest`, `fast-check`, `@playwright/test`, `@axe-core/playwright`

### 20.3 Non-Negotiable Engineering Invariants ("Do NOT Break")

1. **Zero Global `COOP`/`COEP`:** Never add site-wide `Cross-Origin-Embedder-Policy: require-corp` in `public/_headers`. Use SQLite `opfs-sahpool`, PGlite `idb://`, and single-threaded DuckDB-Wasm (`eh`) so OAuth, fonts, and external links never break.
2. **Never Use Deprecated SQLite `Worker1`/`Promiser1`:** Use a direct Web Worker with SQLite's `oo1` API and explicit `worker.terminate()` timeout enforcement.
3. **Never Ship Mermaid.js to the Browser:** Pre-render all static Mermaid blocks to inline SVG during Astro's build pipeline.
4. **Always Enforce Reduced Motion & Provenance:** Wrap all Motion animations in `<MotionConfig reducedMotion="user">` and render explicit provenance badges (`VERIFIED FACT`, `DOCUMENTED ARCHITECTURE`, `PEDAGOGICAL SIMULATION`, `FICTIONAL CASE STUDY`) on every case study and lab.
5. **100% Offline-First Autonomy:** Every lesson, lab, SQLite playground, dataset, flashcard deck, and progress tracker must function with zero backend and zero login. Cloud sync is strictly opt-in.
6. **Zero Unverified SQL or Copied IP:** Every SQL snippet in MDX and every question solution must execute cleanly in `npm run test:sql-corpus`. Never import or copy copyrighted questions or textbook passages.

### 20.4 Agent Execution & Verification Commands

```bash
# 1. Validate TypeScript, Astro Content Collection Zod schemas & build static site + Pagefind index
npm run check && npm run build

# 2. Run all deterministic engine unit tests & fast-check mathematical property tests
npm run test:unit

# 3. Extract & execute every SQL snippet in lessons & question banks against SQLite WASM + PGlite
npm run test:sql-corpus

# 4. Run cross-browser Playwright E2E, offline PWA checks & WCAG 2.2 AA axe-core audits
npm run test:e2e
```

**Definition of Done:** All four commands exit `0`, every row of the Section 18 Curriculum Coverage Matrix resolves to a live route and passing test, and the built bundle deploys cleanly to Cloudflare Pages/Workers with Static Assets.


---

## Appendix A: Complete AKTU B.Tech CSE DBMS Syllabus (`BCS501` Theory & `BCS551` Lab)

**University:** Dr. A.P.J. Abdul Kalam Technical University (AKTU), Uttar Pradesh, Lucknow  
**Program:** B.Tech CSE / CS / AI / AIML / DS / Cyber Security / IoT — Semester V (3rd Year)  
**Codes:** Theory `BCS501` / `BCS501H` *(legacy `KCS501`)* — `L-T-P: 3-1-0`, `4 Credits`, `40 Lectures` | Practical Lab `BCS551` *(legacy `KCS551`)*

### A.1 Course Outcomes (`BCS501`)
- **CO 1 (`K3`):** Apply knowledge of database for real-life applications.
- **CO 2 (`K3, K4`):** Apply query processing techniques to automate the real-time problems of databases.
- **CO 3 (`K2, K3`):** Identify and solve the redundancy problem in database tables using normalization.
- **CO 4 (`K2, K4`):** Understand the concepts of transactions and their processing so they are familiar with a broad range of database management issues including data integrity, security, and recovery.
- **CO 5 (`K3, K6`):** Design, develop, and implement a small database project using database tools.

### A.2 Unit-Wise Theory Syllabus (`BCS501` — 8 Lectures per Unit)

| Unit | Official AKTU Syllabus Topics | Mapped DBMS Universe Modules & Labs |
| :--- | :--- | :--- |
| **Unit I (08 hrs)** | **Introduction:** Overview, Database System vs File System, Database System Concept and Architecture, Data Model Schema and Instances, Data Independence, Database Languages and Interfaces, DDL, DML, Overall Database Structure. **ER Modeling:** ER Model Concepts, Notation for ER Diagram, Mapping Constraints, Keys (Super Key, Candidate Key, Primary Key), Generalization, Aggregation, Reduction of ER Diagrams to Tables, Extended ER Model, Relationships of Higher Degree. | M01, M02 · Lab 01, Lab 20 |
| **Unit II (08 hrs)** | **Relational Data Model & Language:** Relational Data Model Concepts, Integrity Constraints (Entity Integrity, Referential Integrity, Keys Constraints, Domain Constraints), Relational Algebra, Relational Calculus (Tuple & Domain Calculus). **SQL:** Characteristics & Advantages of SQL, Data Types & Literals, Types of SQL Commands, Operators & Procedures, Tables, Views & Indexes, Queries & Subqueries, Aggregate Functions, Insert/Update/Delete, Joins, Unions, Intersection, Minus, Cursors, Triggers, Procedures in SQL/PL-SQL. | M03, M04, M05, M06 · Lab 02, Lab 03, Lab 04, SQL Playground (SQLite + PGlite) |
| **Unit III (08 hrs)** | **Database Design & Normalization:** Functional Dependencies, Normal Forms (1NF, 2NF, 3NF, BCNF), Inclusion Dependence, Lossless-Join Decompositions, Normalization using FD, MVD (4NF), and JDs (5NF), Alternative Approaches to Database Design. | M07 · Lab 05, Lab 06 |
| **Unit IV (08 hrs)** | **Transaction Processing Concept:** Transaction System, Testing of Serializability, Serializability of Schedules (Conflict & View Serializable), Recoverability, Recovery from Transaction Failures, Log-Based Recovery, Checkpoints, Deadlock Handling. **Distributed Database:** Distributed Data Storage, Concurrency Control, Directory System. | M11 (`l01–l03`, `l06`), M12, M14 (`l01–l04`) · Lab 09, Lab 11, Lab 14, Lab 18, Lab 19 |
| **Unit V (08 hrs)** | **Concurrency Control Techniques:** Concurrency Control, Locking Techniques, Timestamping Protocols, Validation-Based Protocol, Multiple Granularity, Multi-Version Schemes, Recovery with Concurrent Transactions, Case Study of Oracle. | M11 (`l05`, `l07`, `l08`), Oracle comparison notes · Lab 10, Lab 12, Lab 13 |

### A.3 Official AKTU Prescribed Textbooks (`BCS501`)
1. Korth, Silberschatz & Sudarshan — *Database System Concepts* (McGraw-Hill)
2. C. J. Date — *An Introduction to Database Systems* (Addison-Wesley)
3. Elmasri & Navathe — *Fundamentals of Database Systems* (Addison-Wesley / Pearson)
4. Patrick O'Neil — *Database: Principles, Programming, and Performance* (Elsevier)
5. Ramakrishnan & Gehrke — *Database Management Systems* (McGraw-Hill)
6. Leon & Leon — *Database Management Systems* (Vikas Publishing House)
7. Bipin C. Desai — *An Introduction to Database Systems* (Galgotia Publications)
8. Majumdar & Bhattacharya — *Database Management Systems* (TMH)

### A.4 Practical Lab Syllabus (`BCS551` / `KCS551`)
1. Installing Oracle / MySQL.
2. Creating ER Diagrams using CASE tools *(mapped to Lab 01)*.
3. SQL statements in Oracle/MySQL: basic `SELECT`, restricting/sorting, joins across multiple tables, group/aggregate functions, DML (`INSERT`/`UPDATE`/`DELETE`), DDL table management.
4. Normalization *(mapped to Lab 06)*.
5. Creating Cursors.
6. Creating Stored Procedures and Functions *(mapped to PGlite PL/pgSQL)*.
7. Creating Packages and Triggers.
8. Design & implementation of **Payroll Processing System**.
9. Design & implementation of **Library Information System** *(mapped to Project P01)*.
10. Design & implementation of **Student Information System** *(mapped to Project P02)*.
11. Automatic Backup and Recovery of Files.
12. **Mini Project** (choose one): Inventory Control System, Material Requirement Processing, Hospital Management System *(P04)*, Railway Reservation System *(P05)*, Personal Information System, Web-Based User Identification System, Timetable Management System, or Hotel Management System.

**Verified AKTU Syllabus References:** [AKTU 2024–25 CSE Syllabus PDF (Dronacharya Mirror)](https://gnindia.dronacharya.info/Downloads/Syllabus/B-Tech-CSE-Syllabus-3rd-Year-2024-25-26112024.pdf) | [MIMT Syllabus PDF](https://www.mimt.org/pdf/B.Tech.%20CSE%20%28Data%20Science%29%20Syllabus%203rd%20year.pdf) | [BCS501 Unique Series](https://syllabus.uniqueseries.in/aktu/bcs501-database-management-system/) | [BCS551 StudyBae](https://studybae.in/aktu/b-tech-cse/semester-5/bcs551-database-management-system-lab)
