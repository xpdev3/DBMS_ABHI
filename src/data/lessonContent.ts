import type { Lesson, Module } from './curriculum';
import { module07Content } from './module07Content';
import type { LessonContent } from './lessonTypes';
import { lessonGuides } from './guides';

export type { LessonContent, LessonSection, LessonExample, LessonQuiz, LessonVisual, LessonVisualStep } from './lessonTypes';

const detailedContent: Record<string, LessonContent> = {
  'm01-l01': {
    provenance: 'VERIFIED FACT',
    intro: 'A database is not just a folder of files. It is a shared, managed view of data that can survive concurrent users and failures.',
    sections: [
      { heading: 'The problem with plain files', paragraphs: ['CSV files are excellent for small, single-user workflows. But when several applications read and write the same data, duplicates, partial updates, and inconsistent states become difficult to prevent.'], bullets: ['Redundancy makes one change require many updates.', 'A crash can leave a file half-written.', 'Concurrent edits can overwrite one another.'] },
      { heading: 'What a DBMS adds', paragraphs: ['A database management system coordinates access through a transaction manager, a query processor, and a storage manager. Constraints protect invariants; indexes make access efficient; recovery logs make committed work durable.'], code: 'SELECT name, price\nFROM products\nWHERE price < 500;\n-- The DBMS decides how to find and return the rows.' },
      { heading: 'Check your understanding', bullets: ['Why is “just make a backup” not enough for concurrent access?', 'Which DBMS component decides whether an index can be used?'] },
    ],
  },
  'm02-l01': {
    provenance: 'DOCUMENTED ARCHITECTURE',
    intro: 'Conceptual modeling starts by separating the things in your world from the tables you will eventually store.',
    sections: [
      { heading: 'Entities, attributes, and identity', paragraphs: ['An entity represents a distinguishable thing, such as a customer or a product. Attributes describe it. A key attribute uniquely identifies an instance within its entity set.'], bullets: ['Composite attributes can be broken into smaller pieces.', 'Multivalued attributes may need their own relation.', 'Derived attributes can be computed from stored data.'] },
      { heading: 'From model to relation', paragraphs: ['During mapping, entities usually become tables, attributes become columns, and relationships become foreign keys or junction tables. The mapping rules depend on cardinality and participation—not just on drawing a diagram.'], code: 'CREATE TABLE customers (\n  customer_id INTEGER PRIMARY KEY,\n  full_name VARCHAR(100) NOT NULL,\n  email VARCHAR(120) NOT NULL UNIQUE\n);' },
    ],
  },
  'm05-l03': {
    provenance: 'VERIFIED FACT',
    intro: 'NULL is the absence of a known value—not zero, not an empty string, and not a value that behaves like TRUE or FALSE.',
    sections: [
      { heading: 'Three-valued logic', paragraphs: ['SQL comparisons with NULL produce UNKNOWN. WHERE keeps rows only when the condition is TRUE, so UNKNOWN rows are filtered out.'], bullets: ['Use IS NULL or IS NOT NULL to test for missing values.', 'Use COALESCE when a fallback value is appropriate.', 'Be careful with NOT IN when a subquery can return NULL.'] },
      { heading: 'A safer pattern', paragraphs: ['NOT EXISTS expresses “there is no matching row” without the NULL trap. It is often the clearest way to express anti-joins.'], code: 'SELECT c.full_name\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.customer_id\n    AND o.status <> \'CANCELLED\'\n);' },
    ],
  },
  'm07-l02': {
    provenance: 'VERIFIED FACT',
    intro: 'Attribute closure answers a practical question: given a set of attributes and dependencies, what else can I determine?',
    sections: [
      { heading: 'Closure', paragraphs: ['Start with the attributes on the left side of the closure calculation. Repeatedly add attributes that appear on the right side of a dependency whose left side is already known.'], code: 'R(A, B, C, D)\nFDs: A → B, B → C\nClosure of A = {A, B, C}', bullets: ['A is a superkey when its closure contains every attribute.', 'Candidate keys are minimal superkeys.', 'Attributes that never appear on a right side must be in every key.'] },
      { heading: 'Why it matters', paragraphs: ['Closure is the foundation for finding keys, testing normal forms, and reasoning about lossless decomposition.'] },
    ],
  },
  'm09-l02': {
    provenance: 'PEDAGOGICAL SIMULATION',
    intro: 'A B+ tree keeps data in linked leaves and separator keys in internal nodes, making range scans and disk I/O predictable.',
    sections: [
      { heading: 'Internal nodes versus leaves', paragraphs: ['An internal node stores block pointers and search keys, but not record pointers. A leaf stores keys with record pointers and a link to the next leaf.'], code: 'Internal node:  p × block_pointer + (p − 1) × key ≤ block_size\nLeaf node:     entries × (key + record_pointer) + sibling_pointer ≤ block_size', bullets: ['More fanout can mean a shallower tree.', 'Linked leaves make ordered range scans efficient.', 'Insertion may require a page split and a separator-key promotion.'] },
      { heading: 'Try the calculation', paragraphs: ['Open the B+ Tree Laboratory to insert keys and inspect the resulting leaf links. The numbers are a teaching model; production engines have additional metadata and page-layout details.'] },
    ],
  },
  'm11-l04': {
    provenance: 'DOCUMENTED ARCHITECTURE',
    intro: 'Isolation levels are not just labels. Their real behavior determines whether concurrent transactions can produce anomalies.',
    sections: [
      { heading: 'Lost update and write skew', paragraphs: ['Two transactions can read the same snapshot and then overwrite each other or violate an invariant across different rows. A single-row lock may not protect a cross-row rule.'], bullets: ['Lost update: two writes based on the same old value.', 'Write skew: each transaction makes a decision from a snapshot that becomes invalid together.', 'Serializable isolation or explicit locking can prevent these outcomes.'] },
      { heading: 'Simulation boundary', paragraphs: ['Browser SQL engines are useful for executing SQL, but a single browser connection cannot faithfully demonstrate every multi-session locking scenario. The concurrency labs therefore use clearly labeled deterministic simulations.'] },
    ],
  },
  'm12-l02': {
    provenance: 'DOCUMENTED ARCHITECTURE',
    intro: 'Write-ahead logging ensures that a data page never reaches disk before the log record needed to recover it.',
    sections: [
      { heading: 'The WAL rule', paragraphs: ['A log sequence number identifies a log record. Before flushing a dirty data page, the corresponding log records must be durable. This makes redo possible after a crash.'], bullets: ['Analysis reconstructs transaction and recovery state.', 'Redo replays changes, including changes made by committed transactions.', 'Undo rolls back transactions that did not commit.'] },
      { heading: 'Connect it to recovery', paragraphs: ['The ARIES laboratory lets you step through these phases and see why compensation log records are needed during undo.'] },
    ],
  },
};

export function getLessonContent(lesson: Lesson, module: Module): LessonContent {
  // Keep the completed Module 07 pilot unchanged. Every other lesson uses its
  // authored guide when available, with the older detailed notes as fallback.
  const pilot = module07Content[lesson.id];
  if (pilot) return pilot;
  const guide = lessonGuides[lesson.id];
  const detailed = detailedContent[lesson.id];
  if (guide) {
    return {
      provenance: 'AUTHORED GUIDE',
      intro: guide.summary,
      estimatedMinutes: 8,
      sections: detailed?.sections ?? [],
      guide,
    };
  }
  if (detailed) return detailed;
  return {
    provenance: 'CURRICULUM PREVIEW',
    intro: module.description,
    sections: [
      { heading: 'Why this lesson matters', paragraphs: [`${lesson.title} is part of the ${module.title} path. Use this preview to connect the topic to the larger curriculum before opening the full research notes.`] },
      { heading: 'Explore the concept', bullets: ['Start with the problem the concept solves.', 'Trace the idea through a concrete example.', 'Connect it to a lab or a SQL query.', 'Review the trade-offs and common misconceptions.'] },
      { heading: 'Check your understanding', paragraphs: [`What would you expect to happen if this concept were implemented incorrectly? The practice center and related labs provide opportunities to test that intuition.`] },
    ],
  };
}
