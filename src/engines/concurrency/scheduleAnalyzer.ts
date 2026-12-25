export interface ScheduleOperation {
  transaction: string;
  type: 'R' | 'W' | 'C' | 'A';
  item?: string;
  raw: string;
  index: number;
}

export interface Conflict {
  first: ScheduleOperation;
  second: ScheduleOperation;
}

export interface PrecedenceEdge {
  from: string;
  to: string;
}

export interface ScheduleAnalysis {
  operations: ScheduleOperation[];
  conflicts: Conflict[];
  edges: PrecedenceEdge[];
  hasCycle: boolean;
  serialOrders: string[][];
  conflictSerializable: boolean;
}

export function parseSchedule(input: string): ScheduleOperation[] {
  const operations: ScheduleOperation[] = [];
  const pattern = /([RWCA])(\w+)(?:\(([^)]+)\))?/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(input)) !== null) {
    const [, type, transaction, item] = match;
    operations.push({
      transaction: `T${transaction}`,
      type: type as ScheduleOperation['type'],
      item: item?.trim(),
      raw: match[0],
      index: operations.length,
    });
  }
  if (operations.length === 0) throw new Error('Enter operations such as R1(A), W2(A), C1, C2.');
  return operations;
}

export function analyzeSchedule(input: string | ScheduleOperation[]): ScheduleAnalysis {
  const operations = typeof input === 'string' ? parseSchedule(input) : input;
  const conflicts: Conflict[] = [];
  const edgeSet = new Set<string>();

  for (let firstIndex = 0; firstIndex < operations.length; firstIndex += 1) {
    for (let secondIndex = firstIndex + 1; secondIndex < operations.length; secondIndex += 1) {
      const first = operations[firstIndex];
      const second = operations[secondIndex];
      if (first.transaction === second.transaction || first.item !== second.item) continue;
      if (first.type !== 'R' && first.type !== 'W') continue;
      if (second.type !== 'R' && second.type !== 'W') continue;
      if (first.type !== 'W' && second.type !== 'W') continue;
      conflicts.push({ first, second });
      edgeSet.add(`${first.transaction}->${second.transaction}`);
    }
  }

  const transactions = [...new Set(operations.map((operation) => operation.transaction))].sort();
  const edges = [...edgeSet].map((edge) => {
    const [from, to] = edge.split('->');
    return { from, to };
  });
  const serialOrders = topologicalOrders(transactions, edges);
  const hasCycle = serialOrders.length === 0;

  return {
    operations,
    conflicts,
    edges,
    hasCycle,
    serialOrders,
    conflictSerializable: !hasCycle,
  };
}

function topologicalOrders(transactions: string[], edges: PrecedenceEdge[]): string[][] {
  const result: string[][] = [];
  const visit = (remaining: string[], current: string[]) => {
    if (remaining.length === 0) {
      result.push(current);
      return;
    }
    for (const transaction of remaining) {
      const hasIncoming = edges.some((edge) => edge.to === transaction && remaining.includes(edge.from));
      if (hasIncoming) continue;
      visit(remaining.filter((item) => item !== transaction), [...current, transaction]);
    }
  };
  visit(transactions, []);
  // A cyclic graph has no topological order; an acyclic graph with no edges
  // still has the expected permutation set for small teaching schedules.
  return result;
}

export function formatSchedule(operations: ScheduleOperation[]) {
  return operations.map((operation) => operation.raw).join(', ');
}
