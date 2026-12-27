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
  const overlap = r + w > n;
  return {
    overlap,
    readYourWrites: synchronous,
    note: synchronous
      ? 'Synchronous propagation is assumed in this teaching model.'
      : overlap
        ? 'Quorum overlap creates a possible read/write intersection, but version checks and read routing are still required; overlap alone is not a read-your-writes guarantee.'
        : 'Without overlap, a read can miss a concurrent write.',
  };
}

export function estimateResharding(oldNodes: number, newNodes: number) {
  const previous = Math.max(1, oldNodes);
  const next = Math.max(previous + 1, newNodes);
  return {
    moduloMovedPercent: Math.round((previous / next) * 1000) / 10,
    consistentMovedPercent: Math.round((1 / next) * 1000) / 10,
    note: 'Uniform-key estimates for adding one node; real key distribution and virtual nodes change the result.',
  };
}

export function analyzePartition(nodeCount: number, isolatedNodes: number) {
  const nodes = Math.max(1, Math.floor(nodeCount));
  const isolated = Math.min(nodes - 1, Math.max(1, Math.floor(isolatedNodes)));
  const majority = Math.floor(nodes / 2) + 1;
  const largestGroup = Math.max(isolated, nodes - isolated);
  return {
    majority,
    isolated,
    largestGroup,
    canElect: largestGroup >= majority,
    note: 'A Raft-style majority is required in the larger partition; the minority cannot make progress.',
  };
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('en-IN').format(value);
}
