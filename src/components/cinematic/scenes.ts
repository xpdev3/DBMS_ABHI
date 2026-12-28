import { allLessons, getModule } from '../../data/curriculum';
import { lessonGuides } from '../../data/guides';

export type CinematicSceneKind =
  | 'architecture'
  | 'indexing'
  | 'sql'
  | 'normalization'
  | 'transactions'
  | 'distributed';

export interface CinematicStep {
  title: string;
  detail: string;
}

export interface CinematicSceneDefinition {
  id: string;
  kind: CinematicSceneKind;
  chapter: string;
  eyebrow: string;
  title: string;
  summary: string;
  diagramTitle: string;
  diagramDescription: string;
  steps: CinematicStep[];
  href: string;
  linkLabel: string;
}

/**
 * Original teaching scenes. These describe concepts, not a particular DBMS'
 * implementation or performance characteristics.
 */
export const homepageScenes: CinematicSceneDefinition[] = [
  {
    id: 'architecture',
    kind: 'architecture',
    chapter: '01 / Architecture',
    eyebrow: 'THE QUERY ATLAS',
    title: 'One query. A whole system at work.',
    summary: 'Follow a small SQL statement as it becomes a plan, touches storage, and returns tuples.',
    diagramTitle: 'A query moving through database subsystems',
    diagramDescription: 'SQL text enters a parser and optimizer, executes against buffered storage pages, and returns result tuples.',
    steps: [
      { title: 'Read and understand', detail: 'The parser checks SQL syntax; the catalog resolves table and column names.' },
      { title: 'Choose a route', detail: 'The optimizer compares possible plans before choosing an execution strategy.' },
      { title: 'Touch the right pages', detail: 'The executor reads buffered pages and returns tuples, not raw disk bytes.' },
    ],
    href: '/architecture',
    linkLabel: 'Open the architecture explorer',
  },
  {
    id: 'indexing',
    kind: 'indexing',
    chapter: '02 / Indexing',
    eyebrow: 'FIND THE PAGE, NOT EVERY PAGE',
    title: 'A shorter path to the right row.',
    summary: 'A B+ tree keeps a balanced search path so an index can avoid a full table scan.',
    diagramTitle: 'A B plus tree search path',
    diagramDescription: 'A search starts at the root, moves through internal nodes, and reaches a leaf containing the requested key.',
    steps: [
      { title: 'Start at the root', detail: 'Root keys direct the search toward the appropriate subtree.' },
      { title: 'Descend, level by level', detail: 'Internal nodes narrow the search while the tree stays balanced.' },
      { title: 'Read the leaf', detail: 'The leaf points to the data page or contains the indexed entry.' },
    ],
    href: '/labs/lab-bplustree',
    linkLabel: 'Explore the B+ tree lab',
  },
  {
    id: 'sql-execution',
    kind: 'sql',
    chapter: '03 / SQL execution',
    eyebrow: 'FROM TEXT TO TUPLES',
    title: 'A plan is a set of instructions.',
    summary: 'See how parsing, logical rewriting, physical planning, and iteration turn SQL into rows.',
    diagramTitle: 'SQL execution pipeline',
    diagramDescription: 'A SQL statement is parsed, rewritten, planned into operators, and executed to produce result rows.',
    steps: [
      { title: 'Parse and bind', detail: 'Syntax and names become a logical representation of the query.' },
      { title: 'Build a physical plan', detail: 'Operators such as scan, filter, and sort are connected into a plan.' },
      { title: 'Execute operators', detail: 'Iterators pull rows through the plan until the result is complete.' },
    ],
    href: '/playground',
    linkLabel: 'Try SQL in the playground',
  },
  {
    id: 'normalization',
    kind: 'normalization',
    chapter: '04 / Normalization',
    eyebrow: 'SEPARATE FACTS WITH PURPOSE',
    title: 'One fact should have one home.',
    summary: 'Normalization removes repeating groups and unwanted dependencies without losing the relationships between facts.',
    diagramTitle: 'Normalization decomposes a repeating table',
    diagramDescription: 'An order items table is separated into orders, items, and products while preserving their relationships.',
    steps: [
      { title: 'Find the repeating group', detail: 'A row that repeats item values signals a structural problem.' },
      { title: 'Remove the dependency', detail: 'Partial and transitive dependencies are identified before decomposition.' },
      { title: 'Preserve the relationships', detail: 'Keys connect the smaller relations so queries can still answer the original question.' },
    ],
    href: '/labs/lab-normalization',
    linkLabel: 'Analyze a normalization example',
  },
  {
    id: 'transactions',
    kind: 'transactions',
    chapter: '05 / Transactions',
    eyebrow: 'A UNIT OF WORK',
    title: 'Commit together, or undo together.',
    summary: 'A transaction groups reads and writes into an atomic unit with a clear beginning and end.',
    diagramTitle: 'Two transactions sharing a lock',
    diagramDescription: 'Two transaction timelines coordinate access to a shared row, then commit or abort and release their resources.',
    steps: [
      { title: 'Begin the unit', detail: 'A transaction starts with a defined set of operations.' },
      { title: 'Coordinate access', detail: 'Locks or other concurrency mechanisms protect shared data.' },
      { title: 'Finish atomically', detail: 'Commit makes the work durable; abort rolls back its changes.' },
    ],
    href: '/labs/lab-locking-deadlock',
    linkLabel: 'Inspect a locking scenario',
  },
  {
    id: 'distributed',
    kind: 'distributed',
    chapter: '06 / Distributed systems',
    eyebrow: 'MANY NODES, ONE LOGICAL DATABASE',
    title: 'Replicate, partition, reconcile.',
    summary: 'Distributed databases split data across nodes and coordinate replicas while presenting a coherent logical view.',
    diagramTitle: 'A partitioned and replicated database',
    diagramDescription: 'A coordinator sends work to partitioned nodes, replicates data, and collects responses for a consistent read.',
    steps: [
      { title: 'Partition the data', detail: 'A key or range determines which node owns a portion of the data.' },
      { title: 'Replicate for resilience', detail: 'Copies reduce data loss and can improve availability.' },
      { title: 'Coordinate a response', detail: 'A coordinator or consensus protocol collects the results learners need to reason about.' },
    ],
    href: '/atlas',
    linkLabel: 'Explore distributed database modules',
  },
];

const chapterByLesson: Record<string, CinematicSceneDefinition> = {
  'm01-l04': homepageScenes[0],
  'm09-l02': homepageScenes[1],
  'm10-l01': homepageScenes[2],
  'm07-l03': homepageScenes[3],
  'm11-l01': homepageScenes[4],
  'm14-l01': homepageScenes[5],
};

const moduleSceneKinds: Record<string, CinematicSceneKind> = {
  m01: 'architecture',
  m02: 'normalization',
  m03: 'sql',
  m04: 'sql',
  m05: 'sql',
  m06: 'sql',
  m07: 'normalization',
  m08: 'architecture',
  m09: 'indexing',
  m10: 'sql',
  m11: 'transactions',
  m12: 'transactions',
  m13: 'distributed',
  m14: 'distributed',
};

/**
 * The six curated scenes above remain animated. Other lessons get a small,
 * lesson-specific static plate derived from their authored guide, without
 * changing the guide or adding another long scroll sequence to the page.
 */
export function getChapterScene(lessonId: string): CinematicSceneDefinition | undefined {
  const curated = chapterByLesson[lessonId];
  if (curated) return curated;
  const lesson = allLessons.find((item) => item.id === lessonId);
  if (!lesson) return undefined;
  const module = getModule(lesson.module)!;
  const guide = lessonGuides[lesson.id];
  return {
    id: `lesson-${lesson.id}`,
    kind: moduleSceneKinds[module.id],
    chapter: `CHAPTER ${String(module.number).padStart(2, '0')} · ${module.title}`,
    eyebrow: `LESSON PLATE · ${lesson.id.toUpperCase()}`,
    title: lesson.title,
    summary: guide.summary,
    diagramTitle: `${lesson.title} · visual reasoning`,
    diagramDescription: `${guide.idea} ${guide.analogy.text}`,
    steps: [
      { title: 'Read the scenario', detail: guide.hook },
      { title: 'Trace the mechanism', detail: guide.idea },
      { title: 'Verify the result', detail: guide.solved.answer },
    ],
    href: guide.labId ? `/labs/${guide.labId}` : `/practice?module=${module.id}&lesson=${lesson.id}`,
    linkLabel: guide.labId ? 'Open the related laboratory' : 'Practice this lesson',
  };
}

export function isGeneratedLessonScene(scene: CinematicSceneDefinition): boolean {
  return scene.id.startsWith('lesson-');
}
