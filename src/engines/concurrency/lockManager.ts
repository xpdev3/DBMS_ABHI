export type LockMode = 'S' | 'X';

export interface LockEvent {
  tx: string;
  resource?: string;
  mode?: LockMode;
  commit?: boolean;
  abort?: boolean;
}

export interface HeldLock {
  tx: string;
  resource: string;
  mode: LockMode;
}

export interface LockWait {
  tx: string;
  resource: string;
  mode: LockMode;
}

export interface LockSimulation {
  locks: HeldLock[];
  waits: LockWait[];
  /** Directed waiter -> lock-holder edges, ready for cycle detection. */
  edges: string[];
  cycle: boolean;
}

function compatible(request: LockMode, held: LockMode) {
  return request === 'S' && held === 'S';
}

function release(locks: HeldLock[], waits: LockWait[], tx: string) {
  for (let index = locks.length - 1; index >= 0; index -= 1) {
    if (locks[index].tx === tx) locks.splice(index, 1);
  }
  for (let index = waits.length - 1; index >= 0; index -= 1) {
    if (waits[index].tx === tx) waits.splice(index, 1);
  }
}

function grantCompatibleWaits(locks: HeldLock[], waits: LockWait[]) {
  let changed = true;
  while (changed) {
    changed = false;
    for (let index = 0; index < waits.length; index += 1) {
      const wait = waits[index];
      // Do not let a later request bypass an earlier incompatible waiter.
      const earlier = waits.slice(0, index).some((candidate) => candidate.resource === wait.resource);
      if (earlier) continue;
      const otherLocks = locks.filter((lock) => lock.resource === wait.resource && lock.tx !== wait.tx);
      if (!otherLocks.every((lock) => compatible(wait.mode, lock.mode))) continue;
      const existing = locks.find((lock) => lock.tx === wait.tx && lock.resource === wait.resource);
      if (existing) existing.mode = wait.mode;
      else locks.push({ tx: wait.tx, resource: wait.resource, mode: wait.mode });
      waits.splice(index, 1);
      changed = true;
      break;
    }
  }
}

function requestLock(locks: HeldLock[], waits: LockWait[], event: LockEvent) {
  if (!event.resource || !event.mode) return;
  const otherLocks = locks.filter((lock) => lock.resource === event.resource! && lock.tx !== event.tx);
  const earlierWait = waits.some((wait) => wait.resource === event.resource && wait.tx !== event.tx);
  const canAcquire = !earlierWait && otherLocks.every((lock) => compatible(event.mode!, lock.mode));
  if (canAcquire) {
    const existing = locks.find((lock) => lock.tx === event.tx && lock.resource === event.resource);
    if (existing) existing.mode = event.mode;
    else locks.push({ tx: event.tx, resource: event.resource, mode: event.mode });
    const waitIndex = waits.findIndex((wait) => wait.tx === event.tx && wait.resource === event.resource);
    if (waitIndex >= 0) waits.splice(waitIndex, 1);
  } else if (!waits.some((wait) => wait.tx === event.tx && wait.resource === event.resource)) {
    waits.push({ tx: event.tx, resource: event.resource, mode: event.mode });
  }
  grantCompatibleWaits(locks, waits);
}

function hasCycle(edges: string[]) {
  const graph = new Map<string, string[]>();
  for (const edge of edges) {
    const [from, to] = edge.split(' → ');
    graph.set(from, [...(graph.get(from) ?? []), to]);
  }
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const visit = (node: string): boolean => {
    if (visiting.has(node)) return true;
    if (visited.has(node)) return false;
    visiting.add(node);
    for (const next of graph.get(node) ?? []) if (visit(next)) return true;
    visiting.delete(node);
    visited.add(node);
    return false;
  };
  return [...graph.keys()].some((node) => visit(node));
}

/** A deterministic shared/exclusive lock and wait-for-graph teaching model. */
export function simulateLocks(events: LockEvent[], upto: number, abortTransaction?: string): LockSimulation {
  const locks: HeldLock[] = [];
  const waits: LockWait[] = [];
  for (const event of events.slice(0, Math.max(0, upto + 1))) {
    if (event.commit || event.abort) {
      release(locks, waits, event.tx);
      grantCompatibleWaits(locks, waits);
      continue;
    }
    requestLock(locks, waits, event);
  }
  if (abortTransaction) {
    release(locks, waits, abortTransaction);
    grantCompatibleWaits(locks, waits);
  }
  const edges = waits.flatMap((wait) => locks
    .filter((lock) => lock.resource === wait.resource && lock.tx !== wait.tx)
    .map((lock) => `${wait.tx} → ${lock.tx}`));
  return { locks, waits, edges, cycle: hasCycle(edges) };
}
