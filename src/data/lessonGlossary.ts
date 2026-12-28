import { allLessons } from './curriculum';
import { glossary, type GlossaryTerm } from './glossary';
import { lessonGuides } from './guides';

export const glossaryAliases: Record<string, string[]> = {
  ACID: ['acid', 'transaction', 'durability', 'isolation'],
  'Attribute closure': ['closure', 'attribute'],
  'B+ tree': ['b+ tree', 'btree', 'tree', 'leaf'],
  'Buffer pool': ['buffer', 'page', 'pin', 'dirty'],
  'Candidate key': ['candidate key', 'superkey', 'primary key'],
  'Canonical cover': ['canonical', 'minimal cover', 'extraneous'],
  'Conflict serializability': ['serializ', 'conflict', 'precedence'],
  'Functional dependency': ['functional depend', 'fd', 'determin'],
  MVCC: ['mvcc', 'snapshot', 'version', 'vacuum', 'hot'],
  Normalization: ['normal', 'anomal', 'decompos', 'bcnf', '1nf', '2nf', '3nf'],
  'Precedence graph': ['precedence', 'graph', 'schedule'],
  'Relational algebra': ['relational algebra', 'algebra', 'calculus', 'selection', 'projection'],
  'Three-valued logic': ['null', 'three-valued', 'unknown', 'coalesce'],
  'Write-ahead logging': ['wal', 'log', 'recovery', 'checkpoint', 'aries', 'redo', 'undo'],
  DBMS: ['dbms', 'database management', 'file system'],
  Entity: ['entit', 'attribute', 'relationship', 'cardinality'],
  Join: ['join', '⋈'],
  SQL: ['sql', 'query', 'select'],
  View: ['view', 'cte', 'materialized'],
  Index: ['index', 'b+ tree', 'btree', 'hash', 'lsm'],
  'Query optimizer': ['optimiz', 'plan', 'execution', 'cost', 'sort'],
  Security: ['secur', 'rbac', 'encryption', 'injection', 'olap', 'nosql', 'vector'],
  Replication: ['replicat', 'quorum', 'shard', 'partition', 'cap', 'consensus', 'distributed', 'cloud'],
};

/** Choose a small, chapter-local set of terms for a lesson's glossary card. */
export function getLessonGlossaryTerms(lessonId: string, moduleId: string): GlossaryTerm[] {
  const lesson = allLessons.find((item) => item.id === lessonId);
  const guide = lessonGuides[lessonId];
  const text = `${lesson?.title ?? ''} ${lesson?.summary ?? ''} ${guide?.summary ?? ''} ${guide?.idea ?? ''}`.toLowerCase();
  const chapterTerms = glossary.filter((term) => term.module === moduleId);
  const matches = chapterTerms.filter((term) => {
    const terms = [term.term.toLowerCase(), ...(glossaryAliases[term.term] ?? [])];
    return terms.some((termText) => text.includes(termText));
  });
  return (matches.length > 0 ? matches : chapterTerms).slice(0, 2);
}
