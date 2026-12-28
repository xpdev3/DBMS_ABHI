export interface Lab {
  id: string;
  number: number;
  title: string;
  module: string;
  description: string;
  engine: string;
  interactive: boolean;
}

export const labs: Lab[] = [
  { id: 'lab-er-builder', number: 1, title: 'ER & EER Diagram Builder', module: 'm02', description: 'Model entities, relationships, keys, and weak entities, then compile the design into relational tables.', engine: 'ER schema compiler', interactive: true },
  { id: 'lab-rel-algebra', number: 2, title: 'Relational Algebra Visualizer', module: 'm04', description: 'Build an operator tree and inspect how selection and projection change each intermediate relation.', engine: 'Relational algebra evaluator', interactive: true },
  { id: 'lab-sql-flow', number: 3, title: 'SQL Logical Execution Flow', module: 'm05', description: 'Step through FROM, WHERE, GROUP BY, HAVING, SELECT, and ORDER BY in logical order.', engine: 'SQLite query snapshots', interactive: true },
  { id: 'lab-join-animator', number: 4, title: 'Join Row Transformer', module: 'm05', description: 'Compare inner, outer, semi, and anti joins while watching rows and NULL padding move through the query.', engine: 'Join iterator', interactive: true },
  { id: 'lab-fd-closure', number: 5, title: 'Functional Dependency Lab', module: 'm07', description: 'Compute attribute closure, candidate keys, and a canonical cover from a set of functional dependencies.', engine: 'FD closure engine', interactive: true },
  { id: 'lab-normalization', number: 6, title: 'Normalization Laboratory', module: 'm07', description: 'Move from an unnormalized table toward 3NF and BCNF while checking lossless joins and dependency preservation.', engine: 'Normalization engine', interactive: true },
  { id: 'lab-bplustree', number: 7, title: 'B+ Tree Laboratory', module: 'm09', description: 'Insert keys, inspect leaf links, and see why disk-friendly indexes matter.', engine: 'B+ tree simulator', interactive: true },
  { id: 'lab-hashing', number: 8, title: 'Hash Indexing Laboratory', module: 'm09', description: 'Explore buckets, collisions, and the difference between static and dynamic hashing.', engine: 'Hash index simulator', interactive: true },
  { id: 'lab-tx-timeline', number: 9, title: 'Transaction Timeline', module: 'm11', description: 'Interleave reads, writes, commits, and aborts across transaction swimlanes.', engine: 'Deterministic transaction simulator', interactive: true },
  { id: 'lab-isolation-anomalies', number: 10, title: 'Isolation Anomaly Laboratory', module: 'm11', description: 'Reproduce dirty reads, lost updates, phantoms, and write skew under different isolation models.', engine: 'MVCC simulator', interactive: true },
  { id: 'lab-serializability', number: 11, title: 'Serializability & Recovery Lab', module: 'm11', description: 'Build a precedence graph and determine whether a schedule has an equivalent serial order.', engine: 'Schedule analyzer', interactive: true },
  { id: 'lab-locking-deadlock', number: 12, title: 'Locking & Deadlock Simulator', module: 'm11', description: 'Inspect lock queues and wait-for graphs as two transactions compete for resources.', engine: 'Lock manager', interactive: true },
  { id: 'lab-mvcc', number: 13, title: 'MVCC Version Explorer', module: 'm11', description: 'Follow tuple versions through snapshots, vacuum, and heap-only updates.', engine: 'MVCC simulator', interactive: true },
  { id: 'lab-aries-wal', number: 14, title: 'ARIES Crash Recovery Lab', module: 'm12', description: 'Step through analysis, redo, and undo after a simulated power failure.', engine: 'WAL recovery simulator', interactive: true },
  { id: 'lab-query-plan', number: 15, title: 'Query Plan Explorer', module: 'm10', description: 'Inspect native SQLite, PostgreSQL, and DuckDB plans and compare how indexes and predicates change the execution strategy.', engine: 'SQLite / PostgreSQL / DuckDB EXPLAIN', interactive: true },
  { id: 'lab-index-bench', number: 16, title: 'Index Performance Laboratory', module: 'm09', description: 'Compare read latency and write overhead as indexes are added to a workload.', engine: 'SQLite benchmark', interactive: true },
  { id: 'lab-storage-engine', number: 17, title: 'Storage Engine Laboratory', module: 'm08', description: 'Inspect slotted pages, buffer frames, and LSM-tree compaction.', engine: 'Storage simulator', interactive: true },
  { id: 'lab-rep-shard', number: 18, title: 'Replication & Sharding Lab', module: 'm14', description: 'Explore replication lag, hotkeys, and consistent hashing across a cluster.', engine: 'Topology simulator', interactive: true },
  { id: 'lab-distributed-cap', number: 19, title: 'Distributed Consistency Lab', module: 'm14', description: 'Inject partitions and inspect quorum reads, writes, and Raft-style leader election.', engine: 'Discrete-event simulator', interactive: true },
  { id: 'lab-dbms-architecture', number: 20, title: 'DBMS Architecture Explorer', module: 'm01', description: 'Trace one SQL statement from the client through parsing, optimization, execution, and disk storage.', engine: 'Architecture trace', interactive: true },
];

export function getLab(id: string) {
  return labs.find((lab) => lab.id === id);
}
