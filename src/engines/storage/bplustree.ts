export interface BPlusTreeNode {
  id: string;
  keys: number[];
  children: BPlusTreeNode[];
  leaf: boolean;
  next?: BPlusTreeNode;
}

interface Split {
  key: number;
  right: BPlusTreeNode;
}

function lowerBound(keys: number[], target: number) {
  let low = 0;
  let high = keys.length;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (keys[middle] < target) low = middle + 1;
    else high = middle;
  }
  return low;
}

/**
 * A compact, deterministic B+ tree for teaching. Order is the maximum number
 * of children; duplicate keys are ignored. It intentionally favors clarity
 * over production-page metadata and concurrency.
 */
export class BPlusTree {
  readonly order: number;
  root: BPlusTreeNode;
  private reads = 0;
  private nodeSequence = 0;

  constructor(order = 4, initialKeys: number[] = []) {
    if (!Number.isInteger(order) || order < 3 || order > 7) throw new Error('Order must be an integer from 3 to 7.');
    this.order = order;
    this.root = this.node(true);
    initialKeys.forEach((key) => this.insert(key));
  }

  private node(leaf: boolean, keys: number[] = [], children: BPlusTreeNode[] = []): BPlusTreeNode {
    this.nodeSequence += 1;
    return { id: `n${this.nodeSequence}`, keys, children, leaf };
  }

  insert(key: number) {
    if (!Number.isFinite(key)) throw new Error('Keys must be finite numbers.');
    const split = this.insertInto(this.root, key);
    if (split) this.root = this.node(false, [split.key], [this.root, split.right]);
  }

  insertMany(keys: number[]) {
    keys.forEach((key) => this.insert(key));
  }

  search(key: number) {
    let current = this.root;
    // Every node visited on the root-to-leaf path is a page read. Count the
    // leaf as well as each internal page instead of counting one search.
    while (true) {
      this.reads += 1;
      if (current.leaf) break;
      let index = 0;
      while (index < current.keys.length && key >= current.keys[index]) index += 1;
      current = current.children[index];
    }
    return current.keys.includes(key);
  }

  rangeScan(low: number, high: number) {
    if (low > high) return [];
    let current = this.root;
    while (true) {
      this.reads += 1;
      if (current.leaf) break;
      let index = 0;
      while (index < current.keys.length && low >= current.keys[index]) index += 1;
      current = current.children[index];
    }
    const result: number[] = [];
    while (current) {
      for (const key of current.keys) {
        if (key > high) return result;
        if (key >= low) result.push(key);
      }
      if (!current.next) break;
      current = current.next;
      this.reads += 1;
    }
    return result;
  }

  leaves(): BPlusTreeNode[] {
    let current = this.root;
    while (!current.leaf) current = current.children[0];
    const result: BPlusTreeNode[] = [];
    while (current) {
      result.push(current);
      current = current.next!;
    }
    return result;
  }

  sortedKeys() {
    return this.leaves().flatMap((leaf) => leaf.keys);
  }

  height() {
    let current = this.root;
    let height = 1;
    while (!current.leaf) {
      current = current.children[0];
      height += 1;
    }
    return height;
  }

  get pageReads() {
    return this.reads;
  }

  resetReads() {
    this.reads = 0;
  }

  private insertInto(current: BPlusTreeNode, key: number): Split | null {
    if (current.leaf) {
      const index = lowerBound(current.keys, key);
      if (current.keys[index] === key) return null;
      current.keys.splice(index, 0, key);
      return current.keys.length >= this.order ? this.splitLeaf(current) : null;
    }

    let index = 0;
    while (index < current.keys.length && key >= current.keys[index]) index += 1;
    const split = this.insertInto(current.children[index], key);
    if (split) {
      current.keys.splice(index, 0, split.key);
      current.children.splice(index + 1, 0, split.right);
    }
    return current.keys.length >= this.order ? this.splitInternal(current) : null;
  }

  private splitLeaf(current: BPlusTreeNode): Split {
    const middle = Math.ceil(current.keys.length / 2);
    const rightKeys = current.keys.splice(middle);
    const right = this.node(true, rightKeys);
    right.next = current.next;
    current.next = right;
    return { key: rightKeys[0], right };
  }

  private splitInternal(current: BPlusTreeNode): Split {
    const middle = Math.floor(current.keys.length / 2);
    const promoted = current.keys[middle];
    const right = this.node(false, current.keys.slice(middle + 1), current.children.slice(middle + 1));
    current.keys = current.keys.slice(0, middle);
    current.children = current.children.slice(0, middle + 1);
    return { key: promoted, right };
  }
}
