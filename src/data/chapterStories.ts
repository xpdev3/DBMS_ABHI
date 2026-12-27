export interface ChapterStory {
  introduction: string[];
  question: string;
  exercise: string;
  conclusion: string;
  references: { title: string; url?: string }[];
}

/** Original chapter framing. Existing lesson guides remain the source of lesson-level detail. */
export const chapterStories: Record<string, ChapterStory> = {
  m01: {
    introduction: ['A database is not merely a larger filing cabinet. It is a coordinated system for preserving meaning, controlling concurrent access, and making work survive failure.', 'In this chapter, follow one statement from SQL text to durable pages. The architectural layers are different jobs, not decorative boxes: each has an input, a responsibility, and an output you can inspect.'],
    question: 'What must remain true while many users change one shared database?',
    exercise: 'Trace SELECT name FROM products WHERE price < 500 through parsing, planning, execution, and storage. Mark where a bad name is rejected and where rows are actually produced.',
    conclusion: 'You can now separate the logical question from the physical work. That distinction becomes the foundation for modeling, indexing, transactions, and recovery.',
    references: [{ title: 'Database System Concepts — database architecture and history' }, { title: 'PostgreSQL documentation — server architecture', url: 'https://www.postgresql.org/docs/current/architecture.html' }],
  },
  m02: {
    introduction: ['Before a table exists, decide what the application means. Entities, attributes, relationships, and participation constraints turn a messy requirement into testable decisions.', 'An ER model is a communication tool, not a visual exercise. Build it until another person can derive the same tables, keys, and integrity rules from your diagram.'],
    question: 'Which relationships in the requirement change the shape of the database?',
    exercise: 'Model a library with members, loans, books, and reservations. Identify weak entities and cardinalities, then derive the minimum relational schema.',
    conclusion: 'A good model makes assumptions visible. Mapping to relations is then a systematic transformation rather than a guessing game.',
    references: [{ title: 'Database System Concepts — entity-relationship modeling' }],
  },
  m03: {
    introduction: ['Relations become trustworthy only when their meaning is precise. Domains, keys, and constraints state what counts as a valid fact; NULL semantics state how uncertainty behaves in queries.', 'Read each constraint as an executable promise. A foreign key is not a warning label—it protects a relationship throughout inserts, updates, and deletes.'],
    question: 'How can a database distinguish missing, unknown, and invalid data?',
    exercise: 'Create customers and orders with a foreign key. Test an invalid parent, an attempted parent deletion, and a predicate using NULL. Record the result of each operation.',
    conclusion: 'Integrity is a property of the whole schema and its operations. Three-valued logic then explains why a missing value cannot simply be treated as false.',
    references: [{ title: 'PostgreSQL — comparison functions and NULL semantics', url: 'https://www.postgresql.org/docs/current/functions-comparison.html' }],
  },
  m04: {
    introduction: ['Relational algebra gives queries a formal language. Operators transform relations into intermediate relations, so each step has a precise meaning independent of SQL syntax.', 'Use trees to reason about equivalence and evaluation order. The same final answer can hide very different amounts of work.'],
    question: 'When do two operator expressions produce the same relation?',
    exercise: 'Build (σ price < 500)(products) ⋈ orders, then rewrite it by moving the selection closer to its source. Explain what is preserved and what changes.',
    conclusion: 'Formal operators give you a vocabulary for proof and optimization. You can now ask not only what a query means, but how it may be evaluated.',
    references: [{ title: 'Database System Concepts — relational algebra' }],
  },
  m05: {
    introduction: ['SQL describes a result rather than spelling out every low-level step. Logical clauses compose in a meaningful order, while the engine remains free to choose an efficient physical plan.', 'Write queries as explanations: identify the source rows, the filter, the grouping, and the final projection before reaching for a join or subquery.'],
    question: 'What rows should survive each stage of the query?',
    exercise: 'Compare INNER JOIN, LEFT JOIN, and an anti-join on the same two tables. Predict NULL padding before running each statement in the playground.',
    conclusion: 'You can now compose filters, joins, aggregation, and subqueries deliberately. Logical correctness comes before micro-optimization.',
    references: [{ title: 'PostgreSQL — SELECT', url: 'https://www.postgresql.org/docs/current/sql-select.html' }, { title: 'SQLite — query planner overview', url: 'https://www.sqlite.org/optoverview.html' }],
  },
  m06: {
    introduction: ['Advanced SQL lets one statement express a complete transformation: a reusable view, a named common table expression, or a window calculation over related rows.', 'The key distinction is scope. A view names a logical result, a CTE scopes a query step, and a window function computes across rows without collapsing them into a group.'],
    question: 'Which rows belong to the current result, and which rows provide context?',
    exercise: 'For each order, calculate its total and the customer’s running total. Compare GROUP BY with OVER (PARTITION BY customer_id) and explain the row counts.',
    conclusion: 'Higher-level SQL becomes easier when you track scope and row cardinality. The next step is understanding how those statements are physically executed.',
    references: [{ title: 'PostgreSQL — window functions', url: 'https://www.postgresql.org/docs/current/functions-window.html' }, { title: 'SQLite — window functions', url: 'https://www.sqlite.org/windowfunctions.html' }],
  },
  m07: {
    introduction: ['Normalization exposes dependencies that tables hide. A fact repeated with the wrong key can create update, insertion, and deletion anomalies.', 'Closure and decomposition are not mechanical rituals. They are ways to check that smaller relations preserve both the facts and the joins needed to reconstruct them.'],
    question: 'Does each fact have one authoritative home without losing a lossless join?',
    exercise: 'Given Order(item, quantity, product_name, product_price), find the functional dependencies. Decompose toward 3NF and prove the joins reconstruct the original rows.',
    conclusion: 'You can now reason about dependencies rather than memorize normal-form labels. Good schema design is testable through anomalies and reconstruction.',
    references: [{ title: 'Database System Concepts — normalization and functional dependencies' }],
  },
  m08: {
    introduction: ['Database work happens through pages, frames, logs, and buffers. A query may feel instantaneous because those details are hidden—not because storage is free.', 'Read storage as a hierarchy of trade-offs: page layout determines what fits together, buffers determine what stays hot, and durable writes obey ordering requirements.'],
    question: 'What happens to data between memory and durable storage?',
    exercise: 'Inspect a slotted page and then force a buffer eviction. Identify the page header, free space, tuple slots, dirty frame, and write-ahead-log dependency.',
    conclusion: 'Storage details explain surprising performance behavior. They also show why indexes, transactions, and recovery cannot be designed in isolation.',
    references: [{ title: 'Database System Concepts — storage and buffer management' }],
  },
  m09: {
    introduction: ['An index trades storage and write work for a shorter search path. B+ trees organize keys across balanced levels, while hashing targets exact equality and LSM structures optimize write-heavy workloads.', 'There is no universally best index. Choose from the predicate, cardinality, update rate, and access pattern—not from the diagram alone.'],
    question: 'Which access pattern makes this structure valuable?',
    exercise: 'Search a B+ tree for key 42, then compare an equality hash lookup and a range scan. Measure the cost of maintaining both on an update-heavy table.',
    conclusion: 'Indexes are workload-specific decisions. You can now connect a query predicate to an access structure and to its maintenance cost.',
    references: [{ title: 'PostgreSQL — B-tree indexes', url: 'https://www.postgresql.org/docs/current/btree.html' }, { title: 'SQLite — query planner overview', url: 'https://www.sqlite.org/optoverview.html' }],
  },
  m10: {
    introduction: ['A query plan is a set of instructions chosen from alternatives. Scans, joins, sorts, and iterators become meaningful when you can see which rows each operator expects.', 'Optimization is evidence-driven. Compare plans, inspect actual row estimates, and change one assumption at a time rather than adding indexes indiscriminately.'],
    question: 'Which operator produces the most rows, and where does the plan diverge from reality?',
    exercise: 'Run EXPLAIN on a join before and after adding an index. Identify scan type, join order, estimated rows, and the trade-off introduced by the new index.',
    conclusion: 'You can now read a plan as a hypothesis about data. Good tuning starts with measurement and ends with a deliberate workload trade-off.',
    references: [{ title: 'PostgreSQL — EXPLAIN and ANALYZE', url: 'https://www.postgresql.org/docs/current/sql-explain.html' }, { title: 'SQLite — EXPLAIN QUERY PLAN', url: 'https://www.sqlite.org/eqp.html' }],
  },
  m11: {
    introduction: ['A transaction groups operations into a unit whose guarantees can be reasoned about. ACID names different responsibilities; concurrency control decides what interleaving is allowed.', 'Locks, snapshots, and isolation levels are mechanisms, not synonyms. Reproduce an anomaly before deciding which mechanism addresses it.'],
    question: 'Which interleaving of two transactions is observable, and which is forbidden?',
    exercise: 'Interleave two transfers that update the same account and then different accounts. Look for lost updates or write skew, and explain the lock or snapshot responsible.',
    conclusion: 'You can now analyze concurrency as a schedule rather than a checkbox. Serializability, durability, and isolation become connected design decisions.',
    references: [{ title: 'MySQL — InnoDB transaction isolation levels', url: 'https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html' }],
  },
  m12: {
    introduction: ['A crash does not erase the need to reason about writes. Write-ahead logging records changes before the corresponding data pages, giving recovery a durable sequence of decisions.', 'Recovery is a reconstruction process: analyze the log, redo repeated work, and undo incomplete work. Each phase has a specific evidence source.'],
    question: 'How can recovery distinguish committed work from an incomplete transaction?',
    exercise: 'Simulate a failure with one committed transaction, one active transaction, and a dirty page. Walk analysis, redo, and undo using only the log and page state.',
    conclusion: 'You can now explain why WAL ordering matters and why recovery must be repeatable. Atomicity becomes a system property, not just an application promise.',
    references: [{ title: 'PostgreSQL — Write-Ahead Logging', url: 'https://www.postgresql.org/docs/current/wal-intro.html' }],
  },
  m13: {
    introduction: ['Database workloads differ. Transactional systems protect many small updates; analytical systems optimize scans and aggregates; document, key-value, and vector systems target different access patterns.', 'Security and architecture belong together. Roles, encryption, isolation, and storage layout all shape what a system can safely and efficiently do.'],
    question: 'Which workload property should determine the database model?',
    exercise: 'Compare an order-entry workload with a product-analytics workload. Choose row or column storage, define appropriate access controls, and justify the trade-off.',
    conclusion: 'There is no single database for every shape of work. You can now justify architectural choices from access patterns instead of fashion.',
    references: [{ title: 'PostgreSQL — database security', url: 'https://www.postgresql.org/docs/current/security.html' }],
  },
  m14: {
    introduction: ['A distributed database splits and replicates state across machines, then coordinates responses while presenting a logical view. Every added node introduces failure modes and coordination costs.', 'Consensus, sharding, and replication solve different problems. Reason about partition behavior, quorum decisions, and consistency before choosing an architecture.'],
    question: 'What happens to reads and writes when the network separates the nodes?',
    exercise: 'Inject a partition into a three-node cluster. Trace a quorum read and write, identify the leader, and explain which consistency guarantee survives.',
    conclusion: 'Distribution is an engineering trade-off, not automatic scale. You can now connect replication, partitioning, consensus, and performance to observable behavior.',
    references: [{ title: 'PostgreSQL — high availability and replication', url: 'https://www.postgresql.org/docs/current/high-availability.html' }],
  },
};
