import { guideQuestions } from './guideQuestions';
import { examQuestions } from './examQuestions';

export type QuestionTrack = 'UNIVERSITY' | 'GATE' | 'INTERVIEW' | 'PRACTICAL';

export interface Question {
  id: string;
  type: 'NAT' | 'MCQ' | 'MSQ' | 'SQL' | 'Concept';
  module: string;
  lessonId: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  prompt: string;
  answer: string;
  solution: string;
  misconception: string;
  track?: QuestionTrack;
  options?: string[];
  correctIndex?: number;
  correctIndexes?: number[];
  tolerance?: number;
  dataset?: string;
  sql?: string;
}

// Original starter items, aligned with the supplied implementation pack.
const starterQuestions: Question[] = [
  {
    id: 'q-m09-nat-014', type: 'NAT', module: 'm09', lessonId: 'm09-l02', difficulty: 'Hard',
    prompt: 'A B+ tree internal node has a 4096-byte block, 12-byte search keys, and 8-byte block pointers. What is the maximum number of block pointers it can hold?',
    answer: '205',
    solution: 'An internal node stores p block pointers and p − 1 keys: 8p + 12(p − 1) ≤ 4096, so 20p ≤ 4108 and p = 205.',
    misconception: 'Do not include record pointers in an internal B+ tree node.',
  },
  {
    id: 'q-m09-nat-015', type: 'NAT', module: 'm09', lessonId: 'm09-l02', difficulty: 'Hard',
    prompt: 'Using the same block and key sizes, a leaf reserves one 8-byte sibling pointer and each entry uses a 12-byte key plus a 10-byte record pointer. How many entries fit?',
    answer: '185',
    solution: '22 entries bytes plus the 8-byte sibling pointer must fit in 4096 bytes: 22p + 8 ≤ 4096, giving p = 185.',
    misconception: 'Remember to reserve the leaf sibling pointer.',
  },
  {
    id: 'q-m08-nat-003', type: 'NAT', module: 'm08', lessonId: 'm08-l02', difficulty: 'Medium',
    prompt: 'An unspanned file has 100,000 fixed-length 180-byte records in 4096-byte blocks. What is the worst-case number of block accesses for binary search?',
    answer: '13',
    solution: 'The blocking factor is ⌊4096 / 180⌋ = 22 records per block. There are ⌈100000 / 22⌉ = 4546 blocks, and ⌈log₂(4546)⌉ = 13.',
    misconception: 'Unspanned records do not share a block.',
  },
  {
    id: 'q-m03-con-004', type: 'Concept', module: 'm03', lessonId: 'm03-l02', difficulty: 'Medium',
    prompt: 'A relation has exactly two candidate keys, {A} and {B,C}. Which statement about superkeys is correct?',
    answer: 'Every superset of either candidate key is a superkey.',
    solution: 'A superkey is any set of attributes that contains a candidate key. Counting them requires accounting for both candidate keys and their overlap.',
    misconception: 'Only the candidate keys themselves are superkeys.',
  },
  {
    id: 'q-m07-mcq-006', type: 'MCQ', module: 'm07', lessonId: 'm07-l06', difficulty: 'Medium',
    prompt: 'Which statement best describes the 3NF versus BCNF trade-off?',
    options: [
      'BCNF always preserves every original dependency.',
      '3NF synthesis can preserve dependencies, while BCNF decomposition may not.',
      '3NF and BCNF are identical.',
      'BCNF allows every non-superkey determinant.',
    ],
    correctIndex: 1,
    answer: '3NF synthesis can preserve dependencies, while BCNF decomposition may not.',
    solution: 'BCNF removes all non-trivial determinant violations, but a dependency-preserving lossless decomposition is not always possible. 3NF synthesis provides a dependency-preserving option.',
    misconception: 'Always decomposing to BCNF is not always the best schema design.',
  },
  {
    id: 'q-m11-msq-007', type: 'MSQ', module: 'm11', lessonId: 'm11-l02', difficulty: 'Hard',
    prompt: 'Which steps are needed to prove conflict serializability of a schedule?',
    options: [
      'Identify pairs of operations that conflict.',
      'Build the precedence graph from those conflicts.',
      'Check that the precedence graph is acyclic.',
      'Require every transaction to write the same data item.',
    ],
    correctIndexes: [0, 1, 2],
    answer: 'Identify conflicting operations, build the precedence graph, and check that it is acyclic.',
    solution: 'Two operations conflict when they belong to different transactions, access the same data item, and at least one is a write. A cycle in the precedence graph means the schedule is not conflict-serializable.',
    misconception: 'View serializability and conflict serializability are the same test.',
  },
  {
    id: 'q-m05-sql-008', type: 'Concept', module: 'm05', lessonId: 'm05-l03', difficulty: 'Medium',
    prompt: 'Why can WHERE id NOT IN (SELECT manager_id FROM employees) return no rows when the subquery contains NULL?',
    answer: 'SQL three-valued logic makes the NOT IN comparison UNKNOWN for every row.',
    solution: 'If the subquery returns NULL, each NOT IN comparison becomes UNKNOWN rather than TRUE. Use NOT EXISTS or filter the subquery with IS NOT NULL.',
    misconception: 'NOT IN behaves like a simple loop over non-NULL values.',
  },
  {
    id: 'q-m06-sql-009', type: 'MCQ', module: 'm06', lessonId: 'm06-l03', difficulty: 'Medium',
    prompt: 'Which window frame is appropriate when you want the current row and all preceding rows in a partition?',
    options: [
      'RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW',
      'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW',
      'GROUPS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING',
      'ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING',
    ],
    correctIndex: 1,
    answer: 'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW',
    solution: 'The ROWS frame counts physical rows and includes the current row when the upper bound is CURRENT ROW.',
    misconception: 'RANGE and ROWS always have identical behavior with peer rows.',
  },
  {
    id: 'q-m01-con-010', type: 'Concept', module: 'm01', lessonId: 'm01-l01', difficulty: 'Easy',
    prompt: 'What is the main reason to use a DBMS instead of a collection of CSV files?',
    answer: 'A DBMS provides shared, concurrent access with integrity, recovery, and query capabilities.',
    solution: 'Files are useful for small or simple data, but a DBMS centralizes constraints, transactions, indexing, and recovery when multiple users or applications depend on the data.',
    misconception: 'A DBMS is only a faster way to store files.',
  },
];

export const questions: Question[] = [...starterQuestions, ...guideQuestions, ...examQuestions];
