export interface RingPoint {
  hash: number;
  node: string;
}

function ringHash(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function buildConsistentRing(nodeCount: number, virtualNodes = 64): RingPoint[] {
  const count = Math.max(1, Math.floor(nodeCount));
  const replicas = Math.max(1, Math.floor(virtualNodes));
  const points: RingPoint[] = [];
  for (let node = 1; node <= count; node += 1) {
    for (let replica = 0; replica < replicas; replica += 1) {
      points.push({ hash: ringHash(`node-${node}#${replica}`), node: `node-${node}` });
    }
  }
  return points.sort((a, b) => a.hash - b.hash || a.node.localeCompare(b.node));
}

function owner(ring: RingPoint[], key: string): string {
  if (ring.length === 0) return 'node-1';
  const hash = ringHash(key);
  let low = 0;
  let high = ring.length;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (ring[middle].hash < hash) low = middle + 1;
    else high = middle;
  }
  return ring[low % ring.length].node;
}

export function assignConsistentKeys(keys: readonly string[], nodeCount: number, virtualNodes = 64): Record<string, string> {
  const ring = buildConsistentRing(nodeCount, virtualNodes);
  return Object.fromEntries(keys.map((key) => [key, owner(ring, key)]));
}

export function measureConsistentResharding(keys: readonly string[], oldNodes: number, newNodes: number, virtualNodes = 64) {
  const before = assignConsistentKeys(keys, oldNodes, virtualNodes);
  const after = assignConsistentKeys(keys, newNodes, virtualNodes);
  const moved = keys.filter((key) => before[key] !== after[key]);
  return {
    before,
    after,
    moved,
    movedPercent: keys.length ? Math.round((moved.length / keys.length) * 1000) / 10 : 0,
  };
}
