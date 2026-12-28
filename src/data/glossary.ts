export interface GlossaryTerm { term: string; symbol?: string; definition: string; module: string }

export function glossarySlug(term: string): string {
  return term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export const glossary: GlossaryTerm[] = [
  { term: 'ACID', definition: 'Atomicity, consistency, isolation, and durability—the four classic transaction properties.', module: 'm11' },
  { term: 'Attribute closure', symbol: 'X⁺', definition: 'The set of all attributes functionally determined by a starting set of attributes.', module: 'm07' },
  { term: 'B+ tree', definition: 'A balanced search tree with separator keys in internal nodes and linked leaves for range scans.', module: 'm09' },
  { term: 'Buffer pool', definition: 'A memory cache of database pages with pin counts, dirty flags, and replacement policies.', module: 'm08' },
  { term: 'Candidate key', definition: 'A minimal superkey: no attribute can be removed without losing uniqueness.', module: 'm03' },
  { term: 'Canonical cover', definition: 'A minimal equivalent set of functional dependencies with no redundant attributes or dependencies.', module: 'm07' },
  { term: 'Conflict serializability', definition: 'A schedule is conflict-serializable when its precedence graph is acyclic.', module: 'm11' },
  { term: 'Functional dependency', symbol: 'X → Y', definition: 'A constraint that equal values of X determine equal values of Y.', module: 'm07' },
  { term: 'MVCC', definition: 'Multi-Version Concurrency Control: readers and writers use different tuple versions.', module: 'm11' },
  { term: 'Normalization', definition: 'Organizing relations to reduce redundancy and update, insertion, and deletion anomalies.', module: 'm07' },
  { term: 'Precedence graph', definition: 'A directed graph of transaction ordering constraints derived from conflicting operations.', module: 'm11' },
  { term: 'Relational algebra', symbol: 'σ, π, ⋈', definition: 'A formal language of selection, projection, joins, and set operations over relations.', module: 'm04' },
  { term: 'Three-valued logic', definition: 'SQL uses TRUE, FALSE, and UNKNOWN when comparisons involve NULL.', module: 'm03' },
  { term: 'Write-ahead logging', symbol: 'WAL', definition: 'A recovery technique that makes log records durable before corresponding data pages.', module: 'm12' },
  { term: 'DBMS', definition: 'Database management system: software that coordinates data storage, queries, concurrency, and recovery.', module: 'm01' },
  { term: 'Entity', definition: 'A distinguishable object or concept in a data model, such as a customer, book, or course.', module: 'm02' },
  { term: 'Join', symbol: '⋈', definition: 'A relational operation that combines rows by matching values from related relations.', module: 'm04' },
  { term: 'SQL', definition: 'Structured Query Language: a declarative language for defining, querying, and managing relational data.', module: 'm05' },
  { term: 'View', definition: 'A named, stored query definition that presents a relation without necessarily storing its result rows.', module: 'm06' },
  { term: 'Index', definition: 'An auxiliary access structure that helps a database find rows without scanning the entire table.', module: 'm09' },
  { term: 'Query optimizer', definition: 'The DBMS component that chooses a low-cost physical execution plan for a logical query.', module: 'm10' },
  { term: 'Security', definition: 'Controls that protect database data through authentication, authorization, encryption, and safe query handling.', module: 'm13' },
  { term: 'Replication', definition: 'Maintaining copies of data on multiple nodes to provide resilience, availability, or read scalability.', module: 'm14' },
];
