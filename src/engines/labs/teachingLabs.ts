export interface HashBucket {
  index: number;
  keys: string[];
}

export function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** A small static hash-index model. It intentionally exposes collisions. */
export function buildHashBuckets(keys: string[], bucketCount: number): HashBucket[] {
  const count = Math.max(1, Math.floor(bucketCount));
  const buckets = Array.from({ length: count }, (_, index) => ({ index, keys: [] as string[] }));
  for (const key of keys) buckets[hashString(key) % count].keys.push(key);
  return buckets;
}

export interface IndexCostInput {
  records: number;
  method: 'linear' | 'hash' | 'bplus';
  query: 'equality' | 'range';
  rangeRows?: number;
  fanout?: number;
}

/**
 * Comparative teaching estimates, not a benchmark. Hash range cost is deliberately
 * poor because hash values do not preserve key order.
 */
export function estimateIndexCost({ records, method, query, rangeRows = 1000, fanout = 205 }: IndexCostInput) {
  const count = Math.max(1, Math.floor(records));
  const height = Math.max(1, Math.ceil(Math.log(count) / Math.log(Math.max(2, fanout))));
  if (method === 'linear') {
    return {
      comparisons: query === 'range' ? count : Math.ceil(count / 2),
      pageReads: query === 'range' ? count : Math.ceil(count / 2),
      label: query === 'range' ? 'Scan until the range is exhausted' : 'Average unsuccessful/successful scan estimate',
    };
  }
  if (method === 'hash') {
    return query === 'equality'
      ? { comparisons: 1, pageReads: 1, label: 'One bucket probe in the idealized model; collisions can add work' }
      : { comparisons: count, pageReads: count, label: 'Hash order does not support ordered range scans' };
  }
  const leafPages = query === 'range' ? Math.max(1, Math.ceil(rangeRows / (fanout * 0.7))) : 1;
  return {
    comparisons: query === 'range' ? rangeRows : 1,
    pageReads: height + leafPages,
    label: `About ${height} internal/leaf navigation level(s) plus ${leafPages} leaf page(s)`,
  };
}

export interface StorageModelInput {
  blockSize: number;
  recordSize: number;
  records: number;
  bufferFrames: number;
  accessPattern: 'sequential' | 'random';
}

export function estimateStorage({ blockSize, recordSize, records, bufferFrames, accessPattern }: StorageModelInput) {
  const blockingFactor = Math.max(1, Math.floor(blockSize / recordSize));
  const blocks = Math.max(1, Math.ceil(records / blockingFactor));
  const estimatedPageReads = accessPattern === 'sequential' ? blocks : Math.min(records, blocks);
  return {
    blockingFactor,
    blocks,
    estimatedPageReads,
    bufferFrames: Math.max(1, Math.floor(bufferFrames)),
    note: accessPattern === 'sequential'
      ? 'Sequential pages can benefit from prefetching; buffer hits reduce actual I/O.'
      : 'Random pages can require independent I/O; this model ignores cache hits for clarity.',
  };
}

export interface QuorumInput { n: number; r: number; w: number; synchronous: boolean; }

export function analyzeQuorum({ n, r, w, synchronous }: QuorumInput) {
  const valid = [n, r, w].every((value) => Number.isInteger(value) && value > 0) && r <= n && w <= n;
  const overlap = valid && r + w > n;
  // Synchronous propagation alone is not enough: a read must also intersect
  // the write quorum and be routed through that quorum in this teaching model.
  const readYourWrites = valid && synchronous && overlap;
  return {
    valid,
    overlap,
    readYourWrites,
    note: !valid
      ? 'Choose positive integer N, R, and W values with R and W no greater than N.'
      : readYourWrites
        ? 'With synchronous propagation, quorum overlap, and quorum-routed reads, the read intersects the write quorum in this model.'
        : synchronous
          ? 'Synchronous propagation alone does not guarantee read-your-writes: R + W must exceed N and reads must use the quorum.'
          : overlap
            ? 'Quorum overlap creates a possible read/write intersection, but asynchronous propagation and read routing still require version checks.'
            : 'Without overlap, a read can miss a concurrent write.',
  };
}

function greatestCommonDivisor(a: number, b: number): number {
  let left = a;
  let right = b;
  while (right) [left, right] = [right, left % right];
  return left;
}

export function estimateResharding(oldNodes: number, newNodes: number) {
  const previous = Math.max(1, Math.floor(oldNodes));
  // The laboratory is an expansion model. Clamp accidental lower input rather
  // than silently calculating a shrink with expansion formulas.
  const next = Math.max(previous + 1, Math.floor(newNodes));
  const divisor = greatestCommonDivisor(previous, next);
  const cycle = (previous / divisor) * next;
  const moduloMoved = Number.isFinite(cycle) && cycle > 0
    ? (1 - previous / cycle) * 100
    : 100;
  const consistentMoved = ((next - previous) / next) * 100;
  return {
    moduloMovedPercent: Math.round(moduloMoved * 10) / 10,
    consistentMovedPercent: Math.round(consistentMoved * 10) / 10,
    note: 'Naive modulo movement is measured over one full least-common-multiple integer-key cycle. Consistent hashing uses a uniform virtual-node estimate; real key distribution and ring placement change both results.',
  };
}

export function analyzePartition(nodeCount: number, isolatedNodes: number) {
  const nodes = Math.max(1, Math.floor(nodeCount));
  const isolated = Math.min(nodes, Math.max(0, Math.floor(isolatedNodes)));
  const majority = Math.floor(nodes / 2) + 1;
  const largestGroup = Math.max(isolated, nodes - isolated);
  return {
    majority,
    isolated,
    largestGroup,
    canElect: isolated < nodes && largestGroup >= majority,
    note: isolated === 0
      ? 'No nodes are isolated, so every node can participate in a Raft-style majority.'
      : isolated === nodes
        ? 'Every node is isolated from the others, so no connected majority is available.'
        : 'A Raft-style majority is required in one connected partition; the minority cannot make progress.',
  };
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('en-IN').format(value);
}
