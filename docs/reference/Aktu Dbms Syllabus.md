# AKTU B.Tech CSE — Database Management System (DBMS) Complete Syllabus

**University:** Dr. A.P.J. Abdul Kalam Technical University (AKTU), Uttar Pradesh, Lucknow  
**Program:** B.Tech (CSE / CS / Computer Engineering / AI / AIML / DS / Cyber Security / IoT) — 3rd Year, Semester V  
**Theory Subject Code:** `BCS501` / `BCS501H` *(Previous Code: `KCS501`)*  
**Lab Subject Code:** `BCS551` *(Previous Code: `KCS551`)*  
**Academic Session Reference:** 2024–25 / 2025–26 / 2026–27

---

## 1. Theory Course Overview (`BCS501`)

| Field | Details |
| :--- | :--- |
| **Course Title** | Database Management System |
| **Course Code** | `BCS501` (`BCS501H` for Honors; legacy `KCS501`) |
| **Semester / Year** | 5th Semester (3rd Year) |
| **L – T – P** | `3 – 1 – 0` (3 Lectures, 1 Tutorial, 0 Practicals) |
| **Total Credits** | `4` |
| **Total Proposed Lectures** | `40 Hours` (5 Units × 8 Lectures per Unit) |
| **Internal Sessional Components** | CT (Class Test): 20, TA (Teacher Assessment): 10 *(plus End Semester Theory Exam per AKTU evaluation scheme)* |

---

## 2. Course Outcomes (COs) & Bloom's Knowledge Levels (KL)

At the end of the course, the student will be able to:

| CO | Course Outcome Statement | Bloom's Knowledge Level (KL) |
| :--- | :--- | :--- |
| **CO 1** | Apply knowledge of database for real-life applications. | `K3` (Applying) |
| **CO 2** | Apply query processing techniques to automate the real-time problems of databases. | `K3, K4` (Applying, Analyzing) |
| **CO 3** | Identify and solve the redundancy problem in database tables using normalization. | `K2, K3` (Understanding, Applying) |
| **CO 4** | Understand the concepts of transactions and their processing so they are familiar with a broad range of database management issues including data integrity, security, and recovery. | `K2, K4` (Understanding, Analyzing) |
| **CO 5** | Design, develop, and implement a small database project using database tools. | `K3, K6` (Applying, Creating) |

---

## 3. Unit-Wise Theory Syllabus (`BCS501`)

### Unit I — Introduction & Data Modeling Using the ER Model *(08 Lectures)*
- **Introduction:**
  - Overview
  - Database System vs. File System
  - Database System Concept and Architecture
  - Data Model, Schema, and Instances
  - Data Independence
  - Database Languages and Interfaces
  - Data Definition Language (DDL) and Data Manipulation Language (DML)
  - Overall Database Structure
- **Data Modeling Using the Entity-Relationship (ER) Model:**
  - ER Model Concepts
  - Notation for ER Diagram
  - Mapping Constraints
  - Keys: Concepts of Super Key, Candidate Key, Primary Key
  - Generalization and Aggregation
  - Reduction of ER Diagrams to Tables
  - Extended ER (EER) Model
  - Relationships of Higher Degree

### Unit II — Relational Data Model, Languages & SQL/PL-SQL *(08 Lectures)*
- **Relational Data Model and Language:**
  - Relational Data Model Concepts
  - Integrity Constraints: Entity Integrity, Referential Integrity, Keys Constraints, Domain Constraints
  - Relational Algebra
  - Relational Calculus: Tuple Relational Calculus (TRC) and Domain Relational Calculus (DRC)
- **Introduction to SQL:**
  - Characteristics of SQL and Advantages of SQL
  - SQL Data Types and Literals
  - Types of SQL Commands
  - SQL Operators and Their Procedures
  - Tables, Views, and Indexes
  - Queries and Subqueries
  - Aggregate Functions
  - `INSERT`, `UPDATE`, and `DELETE` Operations
  - Joins, Unions, Intersection, Minus
  - Cursors, Triggers, and Procedures in SQL / PL-SQL

### Unit III — Database Design & Normalization *(08 Lectures)*
- Functional Dependencies (FDs)
- Normal Forms: First Normal Form (1NF), Second Normal Form (2NF), Third Normal Form (3NF), and Boyce-Codd Normal Form (BCNF)
- Inclusion Dependence
- Lossless-Join Decompositions
- Normalization using Functional Dependencies (FDs), Multivalued Dependencies (MVDs — 4NF), and Join Dependencies (JDs — 5NF)
- Alternative Approaches to Database Design

### Unit IV — Transaction Processing Concepts & Distributed Databases *(08 Lectures)*
- **Transaction Processing Concept:**
  - Transaction System
  - Testing of Serializability
  - Serializability of Schedules: Conflict Serializable and View Serializable Schedules
  - Recoverability
  - Recovery from Transaction Failures
  - Log-Based Recovery
  - Checkpoints
  - Deadlock Handling
- **Distributed Database:**
  - Distributed Data Storage
  - Distributed Concurrency Control
  - Directory System

### Unit V — Concurrency Control Techniques *(08 Lectures)*
- Concurrency Control Overview
- Locking Techniques for Concurrency Control
- Timestamping Protocols for Concurrency Control
- Validation-Based Protocol (Optimistic Concurrency Control)
- Multiple Granularity Locking
- Multi-Version Schemes (MVCC)
- Recovery with Concurrent Transactions
- Case Study of Oracle

---

## 4. Official Recommended Textbooks (AKTU `BCS501`)

1. **Korth, Silberschatz & Sudarshan**, *Database System Concepts*, McGraw-Hill.
2. **C. J. Date**, *An Introduction to Database Systems*, Addison-Wesley.
3. **Elmasri & Navathe**, *Fundamentals of Database Systems*, Addison-Wesley / Pearson.
4. **Patrick O'Neil**, *Database: Principles, Programming, and Performance*, Elsevier.
5. **Ramakrishnan & Gehrke**, *Database Management Systems*, McGraw-Hill.
6. **Alexis Leon & Mathews Leon**, *Database Management Systems*, Vikas Publishing House.
7. **Bipin C. Desai**, *An Introduction to Database Systems*, Galgotia Publications.
8. **A. K. Majumdar & P. Bhattacharya**, *Database Management Systems*, Tata McGraw-Hill (TMH).

---

## 5. Practical Lab Syllabus — Database Management System Lab (`BCS551`)

**Subject Code:** `BCS551` *(Legacy Code: `KCS551`)* | **Type:** Practical (Semester V)

### Prescribed Lab Experiments
1. Installing Oracle / MySQL.
2. Creating Entity-Relationship (ER) Diagrams using CASE tools.
3. Writing SQL statements using Oracle / MySQL:
   - (a) Writing basic SQL `SELECT` statements.
   - (b) Restricting and sorting data.
   - (c) Displaying data from multiple tables (Joins).
   - (d) Aggregating data using group functions.
   - (e) Manipulating data (`INSERT`, `UPDATE`, `DELETE`).
   - (f) Creating and managing tables (DDL & Constraints).
4. Normalization exercises.
5. Creating Cursors.
6. Creating Stored Procedures and Functions.
7. Creating Packages and Triggers.
8. Design and implementation of a **Payroll Processing System**.
9. Design and implementation of a **Library Information System**.
10. Design and implementation of a **Student Information System**.
11. Automatic Backup of Files and Recovery of Files.
12. **Mini Project** (Design & Development of Data and Application) — choose one of:
    - (a) Inventory Control System
    - (b) Material Requirement Processing
    - (c) Hospital Management System
    - (d) Railway Reservation System
    - (e) Personal Information System
    - (f) Web-Based User Identification System
    - (g) Timetable Management System
    - (h) Hotel Management System

*(Note: Per AKTU syllabus guidelines, the instructor may add, delete, modify, or tune experiments as appropriate.)*

---

## 6. Alignment with DBMS Universe Platform

| AKTU Syllabus Unit / Lab | Mapped DBMS Universe Modules | Interactive Labs | Practice Datasets & Projects |
| :--- | :--- | :--- | :--- |
| **Unit I** (Intro, Architecture, ER/EER) | M01 (`m01-l01`..`l05`), M02 (`m02-l01`..`l05`) | Lab 01 (ER Builder), Lab 20 (Architecture) | `atlasmart_db`, `library_db`, Project P01 |
| **Unit II** (Relational Model, RA/RC, SQL, PL/SQL) | M03, M04, M05, M06 (`m06-l04` Triggers/Procs) | Lab 02 (Rel Algebra), Lab 03 (SQL Flow), Lab 04 (Joins) | `university_db`, `atlasmart_db`, PGlite PL/pgSQL |
| **Unit III** (FDs, 1NF–BCNF, 4NF/5NF, Lossless Join) | M07 (`m07-l01`..`l07`) | Lab 05 (FD Closure/Cover), Lab 06 (Normalization & Chase) | `atlasmart_db`, Project P03 |
| **Unit IV** (Transactions, Serializability, Recovery, Deadlock, Distributed DB) | M11 (`m11-l01`..`l03`, `l06`), M12 (`m12-l01`..`l05`), M14 (`m14-l01`..`l04`) | Lab 09 (TX Timeline), Lab 11 (Serializability), Lab 14 (ARIES WAL), Lab 18–19 (Distributed) | `bank_db`, `railgrid_db`, Projects P05, P06, P09 |
| **Unit V** (Locking, Timestamping, Validation/OCC, Multigranularity, MVCC, Oracle) | M11 (`m11-l05`, `l07`, `l08`), Oracle dialect comparison notes | Lab 10 (Isolation), Lab 12 (2PL & Multigranularity), Lab 13 (MVCC) | `bank_db`, `hospital_db`, Project P06 |
| **Lab `BCS551`** (SQL, Triggers, Library/Student/Hospital/Railway Mini-Projects) | M02, M05, M06, M07, M12 | SQL Playground (`SQLite WASM` + `PGlite`) + Lab 01 | `library_db`, `university_db`, `hospital_db`, `railgrid_db`, Projects P01–P05 |

---

## 7. Verified Syllabus Sources

- [AKTU B.Tech CSE 3rd Year Syllabus PDF (2024–25, Dronacharya Mirror)](https://gnindia.dronacharya.info/Downloads/Syllabus/B-Tech-CSE-Syllabus-3rd-Year-2024-25-26112024.pdf)
- [AKTU B.Tech CSE (Data Science) 3rd Year Syllabus PDF (MIMT Mirror)](https://www.mimt.org/pdf/B.Tech.%20CSE%20%28Data%20Science%29%20Syllabus%203rd%20year.pdf)
- [BCS501 Database Management System Syllabus (Unique Series)](https://syllabus.uniqueseries.in/aktu/bcs501-database-management-system/)
- [BCS501 Syllabus & Course Outcomes (University Academy)](https://www.universityacademy.in/item/aktu-database-management-system-bcs501-syllabus)
- [BCS551 Database Management System Lab Syllabus (StudyBae)](https://studybae.in/aktu/b-tech-cse/semester-5/bcs551-database-management-system-lab)
