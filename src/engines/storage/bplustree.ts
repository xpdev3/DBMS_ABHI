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

  /** Delete a key and restore the teaching tree's occupancy invariants. */
  delete(key: number): boolean {
    if (!Number.isFinite(key)) throw new Error('Keys must be finite numbers.');
    const result = this.remove(this.root, key, true);
    if (!result.removed) return false;
    while (!this.root.leaf && this.root.keys.length === 0) this.root = this.root.children[0];
    return true;
  }

  get pageReads() {
    return this.reads;
  }

  resetReads() {
    this.reads = 0;
  }

  private minimumKeys(node: BPlusTreeNode): number {
    return node.leaf ? Math.ceil((this.order - 1) / 2) : Math.ceil(this.order / 2) - 1;
  }

  private firstKey(node: BPlusTreeNode): number {
    let current = node;
    while (!current.leaf) current = current.children[0];
    return current.keys[0];
  }

  /** Internal B+ tree separators are copies of the next child's first key. */
  private refreshSeparators(node: BPlusTreeNode) {
    if (node.leaf) return;
    node.keys = node.children.length < 2 ? [] : node.children.slice(1).map((child) => this.firstKey(child));
  }

  private remove(current: BPlusTreeNode, key: number, isRoot: boolean): { removed: boolean; underflow: boolean } {
    this.reads += 1;
    if (current.leaf) {
      const index = lowerBound(current.keys, key);
      if (current.keys[index] !== key) return { removed: false, underflow: false };
      current.keys.splice(index, 1);
      return { removed: true, underflow: current.keys.length < this.minimumKeys(current) };
    }

    let index = 0;
    while (index < current.keys.length && key >= current.keys[index]) index += 1;
    const result = this.remove(current.children[index], key, false);
    if (!result.removed) return result;
    if (result.underflow) this.rebalanceChild(current, index);
    this.refreshSeparators(current);
    return { removed: true, underflow: !isRoot && current.keys.length < this.minimumKeys(current) };
  }

  private rebalanceChild(parent: BPlusTreeNode, index: number) {
    const child = parent.children[index];
    if (child.keys.length >= this.minimumKeys(child)) return;
    const left = parent.children[index - 1];
    const right = parent.children[index + 1];

    if (left && left.keys.length > this.minimumKeys(left)) {
      if (child.leaf) {
        child.keys.unshift(left.keys.pop()!);
      } else {
        // Move the subtree, then derive all copied separators from its minima.
        child.children.unshift(left.children.pop()!);
        this.refreshSeparators(left);
        this.refreshSeparators(child);
      }
      this.refreshSeparators(parent);
      return;
    }
    if (right && right.keys.length > this.minimumKeys(right)) {
      if (child.leaf) {
        child.keys.push(right.keys.shift()!);
      } else {
        child.children.push(right.children.shift()!);
        this.refreshSeparators(right);
        this.refreshSeparators(child);
      }
      this.refreshSeparators(parent);
      return;
    }

    if (left) {
      if (child.leaf) {
        left.keys.push(...child.keys);
        left.next = child.next;
      } else {
        left.children.push(...child.children);
        this.refreshSeparators(left);
      }
      parent.children.splice(index, 1);
    } else if (right) {
      if (child.leaf) {
        child.keys.push(...right.keys);
        child.next = right.next;
      } else {
        child.children.push(...right.children);
        this.refreshSeparators(child);
      }
      parent.children.splice(index + 1, 1);
    }
    this.refreshSeparators(parent);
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
