export interface GlossaryTerm { term: string; symbol?: string; definition: string; module: string }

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
];
