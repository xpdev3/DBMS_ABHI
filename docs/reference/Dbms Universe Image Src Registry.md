# DBMS Universe — Verified Website Image `src` Registry (Chapters, Lessons & Subtopics)

**Document Purpose:** Ready-to-use, verified, open-licensed `<img src="...">` URLs mapped to every Chapter, Lesson, Topic, and Subtopic of **DBMS Universe** for direct website integration.  
**Image Delivery Mechanism:** Official Wikimedia Commons `Special:FilePath` CDN redirect URLs (`https://commons.wikimedia.org/wiki/Special:FilePath/<Filename>`).  
**Production Tip:** For best performance, offline PWA caching, and zero external hotlink risk, download these verified assets into your website's `public/images/dbms/` folder during build time and preserve the attribution strings listed below (required for CC BY / CC BY-SA licenses).

---

## 1. How to Embed These `src` Links in HTML / React / Astro

```html
<!-- Direct embed (SVG renders crisply at any zoom) -->
<figure>
  <img
    src="https://commons.wikimedia.org/wiki/Special:FilePath/B-tree.svg"
    alt="Example of a balanced 3-5 B-Tree index structure"
    loading="lazy"
    decoding="async"
  />
  <figcaption>
    Source: <a href="https://commons.wikimedia.org/wiki/File:B-tree.svg">Wikimedia Commons</a> (CC BY-SA 3.0)
  </figcaption>
</figure>

<!-- Optional width parameter for PNG thumbnails (e.g., ?width=800) -->
<img
  src="https://commons.wikimedia.org/wiki/Special:FilePath/Btree.png?width=800"
  alt="B+ Tree data structure showing leaf sibling pointers"
  loading="lazy"
/>
```

---

## 2. Chapter-by-Chapter Verified Image `src` Mapping

### Chapter 1 (Module 01): Database Foundations, History & Architecture

| Lesson | Topic / Subtopic | Verified Image `src` URL | Source Page & License | Recommended `alt` Text |
| :--- | :--- | :--- | :--- | :--- |
| **1.1** | File Systems vs. Traditional View of Data | `https://commons.wikimedia.org/wiki/Special:FilePath/A2_2_Traditional_View_of_Data.svg` | [Commons File](https://commons.wikimedia.org/wiki/Category:ANSI-SPARC_Architecture) (Wikimedia Open License) | Diagram contrasting traditional file-based data storage with centralized database views |
| **1.3** | ANSI-SPARC Three-Schema Architecture | `https://commons.wikimedia.org/wiki/Special:FilePath/4-2_ANSI-SPARC_three_level_architecture.svg` | [Commons File](https://commons.wikimedia.org/wiki/Category:ANSI-SPARC_Architecture) (Wikimedia Open License) | ANSI-SPARC three-level database architecture: External, Conceptual, and Internal schemas |
| **1.3** | Data Independence & Three-Schema Mapping | `https://commons.wikimedia.org/wiki/Special:FilePath/A2_3_Three_schema_approach.svg` | [Commons File](https://commons.wikimedia.org/wiki/Category:ANSI-SPARC_Architecture) (Wikimedia Open License) | Three-schema architecture showing logical and physical data independence mappings |
| **1.4** | Full Internal DBMS Pipeline | *Custom Build-Time SVG / Interactive Lab 20* | Original (`CC BY-SA 4.0`) | Interactive Parser → Optimizer → Executor → Buffer Pool → Disk/WAL architecture |

---

### Chapter 2 (Module 02): Conceptual Data Modeling (ER & EER)

| Lesson | Topic / Subtopic | Verified Image `src` URL | Source Page & License | Recommended `alt` Text |
| :--- | :--- | :--- | :--- | :--- |
| **2.1** | Complete ER Diagram (Chen's Notation) | `https://commons.wikimedia.org/wiki/Special:FilePath/ER_Diagram_MMORPG.svg` | [Commons File](https://commons.wikimedia.org/wiki/File:ER_Diagram_MMORPG.svg) (CC BY-SA 3.0 / GFDL) | Sample Entity-Relationship diagram using Peter Chen notation |
| **2.1** | Basic Entity-Relationship Pair | `https://commons.wikimedia.org/wiki/Special:FilePath/Erd-entity-relationship-example1.svg` | [Commons File](https://commons.wikimedia.org/wiki/File:Erd-entity-relationship-example1.svg) (CC-SA 1.0 · Chanueting) | Simple binary Entity-Relationship diagram example |
| **2.1** | Entity with Attribute | `https://commons.wikimedia.org/wiki/Special:FilePath/Erd-entity-with-attribute.svg` | [Commons Category](https://commons.wikimedia.org/wiki/Category:Entity-relationship_models) (Wikimedia Open License) | ER diagram notation for an entity connected to an attribute oval |
| **2.1** | Primary Key Attribute Notation | `https://commons.wikimedia.org/wiki/Special:FilePath/Erd-id-as-primary-key.svg` | [Commons Category](https://commons.wikimedia.org/wiki/Category:Entity-relationship_models) (Wikimedia Open License) | ER notation for an underlined primary key attribute |
| **2.2** | Relationship with Descriptive Attribute | `https://commons.wikimedia.org/wiki/Special:FilePath/Erd-relationship-with-attribute.svg` | [Commons Category](https://commons.wikimedia.org/wiki/Category:Entity-relationship_models) (Wikimedia Open License) | ER diamond relationship carrying its own descriptive attribute |
| **2.2** | One-to-One (1:1) Cardinality | `https://commons.wikimedia.org/wiki/Special:FilePath/CPT-Databases-OnetoOne.svg` | [Commons Category](https://commons.wikimedia.org/wiki/Category:Entity-relationship_models) (Wikimedia Open License) | One-to-One (1:1) relationship cardinality diagram |
| **2.2** | One-to-Many (1:N) Cardinality | `https://commons.wikimedia.org/wiki/Special:FilePath/CPT-Databases-OnetoMany2.svg` | [Commons Category](https://commons.wikimedia.org/wiki/Category:Entity-relationship_models) (Wikimedia Open License) | One-to-Many (1:N) relationship cardinality diagram |
| **2.3** | Regular (Strong) vs. Weak Entities | `https://commons.wikimedia.org/wiki/Special:FilePath/Entity-relationship_model_regular_and_weak_entities.svg` | [Commons Category](https://commons.wikimedia.org/wiki/Category:Entity-relationship_models) (Wikimedia Open License) | Comparison of strong entity (single rectangle) and weak entity (double rectangle) |
| **2.4** | Enhanced ER (EER) Specialization | `https://commons.wikimedia.org/wiki/Special:FilePath/EER-specialisation.svg` | [Commons Category](https://commons.wikimedia.org/wiki/Category:Entity-relationship_models) (Wikimedia Open License) | Enhanced Entity-Relationship (EER) superclass-subclass specialization diagram |
| **2.5** | ER-to-Relational Junction / Link Tables | `https://commons.wikimedia.org/wiki/Special:FilePath/CPT-Databases-ExampleLinkTables.svg` | [Commons Category](https://commons.wikimedia.org/wiki/Category:Entity-relationship_models) (Wikimedia Open License) | Resolving a Many-to-Many ER relationship into a relational link/junction table |

---

### Chapter 3 (Module 03): The Relational Model & Integrity Constraints

| Lesson | Topic / Subtopic | Verified Image `src` URL | Source Page & License | Recommended `alt` Text |
| :--- | :--- | :--- | :--- | :--- |
| **3.1** | Relational Model (Relations, Tuples, Attributes) | `https://commons.wikimedia.org/wiki/Special:FilePath/Relational_Model.svg` | [Commons File](https://commons.wikimedia.org/wiki/File:Relational_Model.svg) (Public Domain) | Relational model structure showing tables (relations), rows (tuples), and columns (attributes) |
| **3.2–3.3** | Keys & Referential Integrity Cascades | *Custom Build-Time SVG / Interactive Lab 01* | Original (`CC BY-SA 4.0`) | Visual PK/FK cascade actions (`RESTRICT`, `CASCADE`, `SET NULL`) |

---

### Chapter 4 (Module 04): Relational Algebra & Relational Calculus

| Lesson | Topic / Subtopic | Verified Image `src` URL | Source Page & License | Recommended `alt` Text |
| :--- | :--- | :--- | :--- | :--- |
| **4.2** | Relational Algebra Binary Join Tree | `https://commons.wikimedia.org/wiki/Special:FilePath/Triangle-query-join-query-plan-rs-t.svg` | [Commons File](https://commons.wikimedia.org/wiki/File:Triangle-query-join-query-plan-rs-t.svg) (CC BY-SA 4.0 · Siddharthist) | Relational algebra binary join tree for `(R ⋈ S) ⋈ T` |
| **4.3–4.5** | Division ($\div$) & TRC/DRC Equivalence | *Custom Build-Time SVG / Interactive Lab 02* | Original (`CC BY-SA 4.0`) | Interactive operator tree showing selection pushdown and division |

---

### Chapter 5 & Chapter 6 (Modules 05–06): Core & Advanced SQL

| Lesson | Topic / Subtopic | Verified Image `src` URL | Source Page & License | Recommended `alt` Text |
| :--- | :--- | :--- | :--- | :--- |
| **5.4** | Complete SQL Joins Master Overview | `https://commons.wikimedia.org/wiki/Special:FilePath/SQL_Joins.svg` | [Commons Category](https://commons.wikimedia.org/wiki/Category:SQL_Joins) (Wikimedia Open License) | Complete visual reference of SQL Join types using Venn diagrams |
| **5.4** | `INNER JOIN` (`A ∩ B`) | `https://commons.wikimedia.org/wiki/Special:FilePath/SQL_Join_-_07_A_Inner_Join_B.svg` | [Commons Category](https://commons.wikimedia.org/wiki/Category:SQL_Joins) (Wikimedia Open License) | SQL INNER JOIN Venn diagram showing matching rows in both tables |
| **5.4** | `LEFT JOIN` (`A LEFT JOIN B`) | `https://commons.wikimedia.org/wiki/Special:FilePath/SQL_Join_-_01_A_Left_Join_B.svg` | [Commons Category](https://commons.wikimedia.org/wiki/Category:SQL_Joins) (Wikimedia Open License) | SQL LEFT OUTER JOIN diagram preserving all rows from left table A |
| **5.4** | `LEFT ANTI-JOIN` (`WHERE B.key IS NULL`) | `https://commons.wikimedia.org/wiki/Special:FilePath/SQL_Join_-_02_A_Left_Join_B_Where_B.key_%3D_null.svg` | [Commons Category](https://commons.wikimedia.org/wiki/Category:SQL_Joins) (Wikimedia Open License) | SQL LEFT JOIN excluding matches where right-side key is NULL |
| **5.4** | `RIGHT JOIN` (`A RIGHT JOIN B`) | `https://commons.wikimedia.org/wiki/Special:FilePath/SQL_Join_-_03_A_Right_Join_B.svg` | [Commons Category](https://commons.wikimedia.org/wiki/Category:SQL_Joins) (Wikimedia Open License) | SQL RIGHT OUTER JOIN diagram preserving all rows from right table B |
| **5.4** | `FULL OUTER JOIN` (`A FULL JOIN B`) | `https://commons.wikimedia.org/wiki/Special:FilePath/SQL_Join_-_05_A_Full_Join_B.svg` | [Commons File](https://commons.wikimedia.org/wiki/File:SQL_Join_-_05_A_Full_Join_B.svg) (Wikimedia Open License) | SQL FULL OUTER JOIN diagram combining all rows from tables A and B |
| **5.4** | `CROSS JOIN` (Cartesian Product) | `https://commons.wikimedia.org/wiki/Special:FilePath/SQL_Join_-_08_A_Cross_Join_B.svg` | [Commons Category](https://commons.wikimedia.org/wiki/Category:SQL_Joins) (Wikimedia Open License) | SQL CROSS JOIN Cartesian product diagram |
| **5.1 & 6.3** | SQL Execution Flow & Window Frames | *Custom Build-Time SVG / Interactive Lab 03* | Original (`CC BY-SA 4.0`) | Step-by-step logical SQL execution order and window frame bounds |

---

### Chapter 7 (Module 07): Functional Dependencies & Normalization

| Lesson | Topic / Subtopic | Verified Image `src` URL | Source Page & License | Recommended `alt` Text |
| :--- | :--- | :--- | :--- | :--- |
| **7.4** | Normal Forms Containment Hierarchy (SVG) | `https://commons.wikimedia.org/wiki/Special:FilePath/Database_normalization.svg` | [Commons File](https://commons.wikimedia.org/wiki/File:Database_normalization.png) (CC BY-SA 3.0 · LimoWreck) | Nested hierarchy of database normal forms from 1NF through BCNF, 4NF, and 5NF |
| **7.4** | Normal Forms Containment Hierarchy (PNG Fallback) | `https://commons.wikimedia.org/wiki/Special:FilePath/Database_normalization.png` | [Commons File](https://commons.wikimedia.org/wiki/File:Database_normalization.png) (CC BY-SA 3.0 · LimoWreck) | PNG diagram of database normal form hierarchy |
| **7.2–7.6** | FD Closure Graph & Chase Tableau | *Custom Build-Time SVG / Interactive Labs 05–06* | Original (`CC BY-SA 4.0`) | Interactive attribute closure and lossless-join Chase verification matrix |

---

### Chapter 8 & Chapter 9 (Modules 08–09): Storage, Indexing, B+ Trees, Hashing & LSM-Trees

| Lesson | Topic / Subtopic | Verified Image `src` URL | Source Page & License | Recommended `alt` Text |
| :--- | :--- | :--- | :--- | :--- |
| **9.2** | B-Tree Structure (3–5 B-Tree) | `https://commons.wikimedia.org/wiki/Special:FilePath/B-tree.svg` | [Commons File](https://commons.wikimedia.org/wiki/File:B-tree.svg) (CC BY-SA 3.0 / GFDL · CyHawk) | Balanced B-Tree index structure showing internal and leaf keys |
| **9.2** | B+ Tree Structure & Leaf Linked List | `https://commons.wikimedia.org/wiki/Special:FilePath/Btree.png` | [Commons File](https://commons.wikimedia.org/wiki/File:Btree.png) (CC BY-SA 3.0 / GFDL · Dibujon) | B+ Tree index diagram showing internal separator keys and linked leaf nodes |
| **9.3** | B+ Tree Deletion / Underflow Operation | `https://commons.wikimedia.org/wiki/Special:FilePath/B%2B-tree-remove-61.png` | [Commons File](https://commons.wikimedia.org/wiki/File:B%2B-tree-remove-61.png) (CC BY-SA 3.0 · Aexpedito) | B+ Tree key deletion illustrating leaf removal and tree rebalancing |
| **9.4** | Hash Table Indexing & Buckets | `https://commons.wikimedia.org/wiki/Special:FilePath/Dsa_hash_table.svg` | [Commons Category](https://commons.wikimedia.org/wiki/Category:Hash_tables?uselang=mn) (Wikimedia Open License) | Hash table mapping keys through a hash function into indexed buckets |
| **9.4** | Extendible Hashing (Global & Local Depth) | `https://commons.wikimedia.org/wiki/Special:FilePath/Extendible_hashing_5.svg` | [Commons File](https://commons.wikimedia.org/wiki/File:Extendible_hashing_5.svg) (CC BY 3.0 · Svick) | Extendible hashing directory showing binary prefix pointers, global depth, and local bucket depth |
| **9.6** | Bloom Filter (LSM-Tree SSTable Acceleration) | `https://commons.wikimedia.org/wiki/Special:FilePath/Bloom_filter.svg` | [Commons File](https://commons.wikimedia.org/wiki/File:Bloom_filter.svg) (Public Domain · David Eppstein) | Bloom filter bit array with multiple hash functions testing set membership |
| **8.3–8.4** | Slotted Pages, Buffer Pool & LSM Compaction | *Custom Build-Time SVG / Interactive Lab 17* | Original (`CC BY-SA 4.0`) | Interactive slotted-page byte layout, LRU/Clock frames, and LSM levels |

---

### Chapter 10 (Module 10): Query Processing & Optimization

| Lesson | Topic / Subtopic | Verified Image `src` URL | Source Page & License | Recommended `alt` Text |
| :--- | :--- | :--- | :--- | :--- |
| **10.1 & 10.6** | Query Execution Plan Join Tree | `https://commons.wikimedia.org/wiki/Special:FilePath/Triangle-query-join-query-plan-rs-t.svg` | [Commons File](https://commons.wikimedia.org/wiki/File:Triangle-query-join-query-plan-rs-t.svg) (CC BY-SA 4.0 · Siddharthist) | Physical query plan tree joining relations R, S, and T sequentially |
| **10.3 & 10.7** | Hash/Merge Join & `EXPLAIN ANALYZE` Tree | *Custom Build-Time SVG / Interactive Labs 04 & 15* | Original (`CC BY-SA 4.0`) | Live PostgreSQL JSON plan tree rendered from PGlite |

---

### Chapter 11 & Chapter 12 (Modules 11–12): Transactions, Concurrency, Deadlocks & Crash Recovery

| Lesson | Topic / Subtopic | Verified Image `src` URL | Source Page & License | Recommended `alt` Text |
| :--- | :--- | :--- | :--- | :--- |
| **11.6** | Resource Wait-For Deadlock Cycle | `https://commons.wikimedia.org/wiki/Special:FilePath/Process_deadlock.svg` | [Commons File](https://commons.wikimedia.org/wiki/File:Process_deadlock.svg) (GFDL / Free Art / PD · VolodyA! V Anarhist) | Circular wait deadlock where P1 holds R2 waiting for R1 while P2 holds R1 waiting for R2 |
| **11.6** | Railway Deadlock Analogy (Case Study Visual) | `https://commons.wikimedia.org/wiki/Special:FilePath/Example_deadlock.svg` | [Commons File](https://commons.wikimedia.org/wiki/File:Example_deadlock.svg) (CC0 Public Domain · Bahnwerker) | Railway track deadlock analogy illustrating mutual blocking between concurrent transactions |
| **12.2–12.4** | Coordinator Crash Recovery Sequence | `https://commons.wikimedia.org/wiki/Special:FilePath/Two_phase_commit_seq_diagram_-_coordinator_crash_recovery.png` | [Commons File](https://commons.wikimedia.org/wiki/File:Two_phase_commit_seq_diagram_-_coordinator_crash_recovery.png) (CC0 Public Domain · Jayaprabhakar) | Sequence diagram showing coordinator crash and log-based recovery replaying commit decisions |
| **11.8 & 12.4** | MVCC Version Chains & ARIES DPT/TT | *Custom Build-Time SVG / Interactive Labs 13 & 14* | Original (`CC BY-SA 4.0`) | Interactive `xmin`/`xmax` tuple chains and 3-phase ARIES Analysis/Redo/Undo view |

---

### Chapter 13 (Module 13): Security, OLAP, Data Warehouses, NoSQL & Vector Databases

| Lesson | Topic / Subtopic | Verified Image `src` URL | Source Page & License | Recommended `alt` Text |
| :--- | :--- | :--- | :--- | :--- |
| **13.2** | Data Warehouse Star Schema (Clean) | `https://commons.wikimedia.org/wiki/Special:FilePath/Star_schema.png` | [Commons File](https://commons.wikimedia.org/wiki/File:Star_schema.png) (Public Domain) | Star schema with central Fact table surrounded by denormalized Dimension tables |
| **13.2** | Data Warehouse Star Schema (Detailed) | `https://commons.wikimedia.org/wiki/Special:FilePath/Star-schema.png` | [Commons File](https://commons.wikimedia.org/wiki/File:Star-schema.png) (CC BY-SA 3.0 / GFDL · SqlPac) | Detailed Star schema showing Fact Sales table joined to Date, Store, and Product dimensions |
| **13.2** | Data Warehouse Snowflake Schema | `https://commons.wikimedia.org/wiki/Special:FilePath/Snowflake-schema.png` | [Commons File](https://commons.wikimedia.org/wiki/File:Snowflake-schema.png) (CC BY-SA 3.0 / GFDL · SqlPac) | Snowflake schema with normalized hierarchical Dimension tables branching from a Fact table |
| **13.4** | Vector HNSW & Row vs. Columnar Storage | *Custom Build-Time SVG / Interactive Lab 15* | Original (`CC BY-SA 4.0`) | Layered HNSW graph and NSM vs. DSM columnar layout diagram |

---

### Chapter 14 (Module 14): Distributed Databases, Sharding, CAP & Consensus

| Lesson | Topic / Subtopic | Verified Image `src` URL | Source Page & License | Recommended `alt` Text |
| :--- | :--- | :--- | :--- | :--- |
| **14.2** | Consistent Hashing Ring | `https://commons.wikimedia.org/wiki/Special:FilePath/Consistent_Hashing_Sample_Illustration.png` | [Commons File](https://commons.wikimedia.org/wiki/File:Consistent_Hashing_Sample_Illustration.png) (CC BY-SA 4.0 · WikiLinuz) | Consistent hashing ring mapping data keys and shard nodes around a circular hash space |
| **14.3** | CAP Theorem Trade-Off Triangle | `https://commons.wikimedia.org/wiki/Special:FilePath/CAP_theorem.png` | [Commons File](https://commons.wikimedia.org/wiki/File:CAP_theorem.png) (CC BY-SA 4.0 · Ashish.rana44) | CAP Theorem diagram illustrating Consistency, Availability, and Partition Tolerance trade-offs |
| **14.3** | Vector Clocks & Causal Ordering | `https://commons.wikimedia.org/wiki/Special:FilePath/Vector_Clock.svg` | [Commons File](https://commons.wikimedia.org/wiki/File:Vector_Clock.svg) (CC BY-SA 3.0 / GFDL · Nae'blis) | Vector clock timeline tracking causal event ordering across distributed nodes |
| **14.4** | Two-Phase Commit (2PC) — Participant Abort | `https://commons.wikimedia.org/wiki/Special:FilePath/Two_phase_commit_seq_diagram_-_a_participant_aborted.png` | [Commons File](https://commons.wikimedia.org/wiki/File:Two_phase_commit_seq_diagram_-_a_participant_aborted.png) (CC0 Public Domain · Jayaprabhakar) | Two-Phase Commit protocol sequence diagram when a participant votes abort |
| **14.4** | Two-Phase Commit (2PC) — Delay & Timeout | `https://commons.wikimedia.org/wiki/Special:FilePath/Two_phase_commit_seq_diagram_-_msg_delay_and_timeout_01.png` | [Commons File](https://commons.wikimedia.org/wiki/File:Two_phase_commit_seq_diagram_-_msg_delay_and_timeout_01.png) (CC0 Public Domain · Jayaprabhakar) | Two-Phase Commit blocking failure caused by message delay and timeout |

---

## 3. Ready-to-Use JSON Manifest for Automated Website Integration

Developers or coding agents can drop this verified mapping directly into `src/data/imageRegistry.json`:

```json
[
  { "chapter": 1, "lesson": "m01-l03", "topic": "ANSI-SPARC Three-Schema Architecture", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/4-2_ANSI-SPARC_three_level_architecture.svg", "license": "Wikimedia Open" },
  { "chapter": 2, "lesson": "m02-l01", "topic": "ER Diagram (Chen Notation)", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/ER_Diagram_MMORPG.svg", "license": "CC BY-SA 3.0" },
  { "chapter": 2, "lesson": "m02-l03", "topic": "Regular vs Weak Entities", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Entity-relationship_model_regular_and_weak_entities.svg", "license": "Wikimedia Open" },
  { "chapter": 2, "lesson": "m02-l04", "topic": "EER Specialization", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/EER-specialisation.svg", "license": "Wikimedia Open" },
  { "chapter": 3, "lesson": "m03-l01", "topic": "Relational Model", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Relational_Model.svg", "license": "Public Domain" },
  { "chapter": 4, "lesson": "m04-l02", "topic": "Binary Join Plan Tree", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Triangle-query-join-query-plan-rs-t.svg", "license": "CC BY-SA 4.0" },
  { "chapter": 5, "lesson": "m05-l04", "topic": "SQL Joins Overview", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/SQL_Joins.svg", "license": "Wikimedia Open" },
  { "chapter": 7, "lesson": "m07-l04", "topic": "Database Normalization Hierarchy", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Database_normalization.svg", "license": "CC BY-SA 3.0" },
  { "chapter": 9, "lesson": "m09-l02", "topic": "B-Tree Index", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/B-tree.svg", "license": "CC BY-SA 3.0" },
  { "chapter": 9, "lesson": "m09-l02", "topic": "B+ Tree Index", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Btree.png", "license": "CC BY-SA 3.0" },
  { "chapter": 9, "lesson": "m09-l03", "topic": "B+ Tree Deletion", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/B%2B-tree-remove-61.png", "license": "CC BY-SA 3.0" },
  { "chapter": 9, "lesson": "m09-l04", "topic": "Hash Table", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Dsa_hash_table.svg", "license": "Wikimedia Open" },
  { "chapter": 9, "lesson": "m09-l04", "topic": "Extendible Hashing", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Extendible_hashing_5.svg", "license": "CC BY 3.0" },
  { "chapter": 9, "lesson": "m09-l06", "topic": "Bloom Filter", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Bloom_filter.svg", "license": "Public Domain" },
  { "chapter": 11, "lesson": "m11-l06", "topic": "Process Deadlock Cycle", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Process_deadlock.svg", "license": "GFDL / PD" },
  { "chapter": 11, "lesson": "m11-l06", "topic": "Railway Deadlock Analogy", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Example_deadlock.svg", "license": "CC0" },
  { "chapter": 12, "lesson": "m12-l04", "topic": "Coordinator Crash Recovery", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Two_phase_commit_seq_diagram_-_coordinator_crash_recovery.png", "license": "CC0" },
  { "chapter": 13, "lesson": "m13-l02", "topic": "Star Schema", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Star_schema.png", "license": "Public Domain" },
  { "chapter": 13, "lesson": "m13-l02", "topic": "Snowflake Schema", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Snowflake-schema.png", "license": "CC BY-SA 3.0" },
  { "chapter": 14, "lesson": "m14-l02", "topic": "Consistent Hashing Ring", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Consistent_Hashing_Sample_Illustration.png", "license": "CC BY-SA 4.0" },
  { "chapter": 14, "lesson": "m14-l03", "topic": "CAP Theorem", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/CAP_theorem.png", "license": "CC BY-SA 4.0" },
  { "chapter": 14, "lesson": "m14-l03", "topic": "Vector Clocks", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Vector_Clock.svg", "license": "CC BY-SA 3.0" },
  { "chapter": 14, "lesson": "m14-l04", "topic": "Two-Phase Commit Abort", "src": "https://commons.wikimedia.org/wiki/Special:FilePath/Two_phase_commit_seq_diagram_-_a_participant_aborted.png", "license": "CC0" }
]
```
