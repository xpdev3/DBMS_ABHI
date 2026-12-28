import { useEffect, useMemo, useState } from 'react';
import { BPlusTree, type BPlusTreeNode } from '../../engines/storage/bplustree';
import { LabPlaybackControls, LabTable } from './shared';

const initialKeys = '9, 3, 7, 1, 8, 5, 2, 6, 4';
const sequentialKeys = '1, 2, 3, 4, 5, 6, 7, 8, 9';

function parseKeys(value: string) {
  return value.split(/[\s,]+/).map(Number).filter(Number.isFinite);
}

function NodeView({ node }: { node: BPlusTreeNode }) {
  return <div className={`tree-node ${node.leaf ? 'is-leaf' : ''}`}><div className="tree-node-label">{node.leaf ? 'LEAF' : 'INTERNAL'} · {node.id}</div><div className="tree-keys">{node.keys.length ? node.keys.map((key) => <span key={key}>{key}</span>) : <span className="faint">empty</span>}</div>{!node.leaf && <div className="tree-children">{node.children.map((child) => <NodeView node={child} key={child.id} />)}</div>}</div>;
}

function nodeRows(root: BPlusTreeNode) {
  const rows: Record<string, string | number | null>[] = [];
  const visit = (node: BPlusTreeNode, depth: number, parent: string) => {
    rows.push({ node: node.id, parent: parent || '—', level: depth, type: node.leaf ? 'LEAF' : 'INTERNAL', keys: node.keys.join(', ') || 'empty', children: node.children.length });
    node.children.forEach((child) => visit(child, depth + 1, node.id));
  };
  visit(root, 0, '');
  return rows;
}

export default function BPlusTreeLab() {
  const [keyInput, setKeyInput] = useState(initialKeys);
  const [step, setStep] = useState(() => parseKeys(initialKeys).length);
  const [playing, setPlaying] = useState(false);
  const [pageReads, setPageReads] = useState(0);
  const [order, setOrder] = useState(4);
  const [key, setKey] = useState('5');
  const [low, setLow] = useState('2');
  const [high, setHigh] = useState('7');
  const [message, setMessage] = useState('Insert a key or run a range scan.');
  const [treeOverride, setTreeOverride] = useState<BPlusTree | null>(null);
  const keys = parseKeys(keyInput);
  const visibleKeys = keys.slice(0, step);
  const tree = useMemo(() => treeOverride ?? new BPlusTree(order, visibleKeys), [keyInput, order, step, treeOverride]);

  useEffect(() => {
    if (!playing) return;
    if (step >= keys.length) { setPlaying(false); return; }
    const timer = window.setTimeout(() => setStep((current) => Math.min(keys.length, current + 1)), 450);
    return () => window.clearTimeout(timer);
  }, [playing, step, keys.length]);

  const updateKeys = (value: string) => {
    setTreeOverride(null);
    setKeyInput(value);
    setStep(parseKeys(value).length);
    setPlaying(false);
    setPageReads(0);
  };
  const addKey = () => {
    const value = Number(key);
    if (!Number.isFinite(value)) { setMessage('Enter a finite numeric key.'); return; }
    const next = [...new Set([...keys, value])];
    updateKeys(next.join(', '));
    setMessage(`Inserted ${value}. The tree was rebuilt with the new key set.`);
  };
  const removeKey = () => {
    const value = Number(key);
    if (!Number.isFinite(value)) { setMessage('Enter a finite numeric key.'); return; }
    if (!visibleKeys.includes(value)) { setMessage(`Key ${key} is not in the visible tree.`); return; }
    const nextTree = new BPlusTree(order, visibleKeys);
    nextTree.delete(value);
    updateKeys(nextTree.sortedKeys().join(', '));
    // Keep the actual deletion result for this view; subsequent edits or
    // playback steps intentionally return to the authored insertion sequence.
    setTreeOverride(nextTree);
    setMessage(`Deleted ${value}. The tree rebalanced after removing the key.`);
  };
  const reset = () => { updateKeys(initialKeys); setMessage('Reset to the authored key sequence.'); };
  const loadPreset = () => { updateKeys(sequentialKeys); setMessage('Loaded sequential keys.'); };
  const search = () => {
    const value = Number(key);
    if (!Number.isFinite(value)) { setMessage('Enter a finite numeric key.'); return; }
    const before = tree.pageReads;
    const found = tree.search(value);
    const reads = tree.pageReads - before;
    setPageReads((current) => current + reads);
    setMessage(`Search ${key}: ${found ? 'found' : 'not found'} · ${reads} page read${reads === 1 ? '' : 's'} this search`);
  };
  const runRange = () => {
    const before = tree.pageReads;
    const result = tree.rangeScan(Number(low), Number(high));
    const reads = tree.pageReads - before;
    setPageReads((current) => current + reads);
    setMessage(`Range [${low}, ${high}] → [${result.join(', ')}] · ${reads} page read${reads === 1 ? '' : 's'}`);
  };
  const exportState = () => {
    const state = { lab: 'lab-bplustree', order, visibleStep: step, totalKeys: keys.length, visibleKeys, height: tree.height(), leaves: tree.leaves().map((leaf) => ({ id: leaf.id, keys: leaf.keys })), sortedKeys: tree.sortedKeys(), pageReads, lastOperation: message, model: 'PEDAGOGICAL SIMULATION' };
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'bplustree-state.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return <div className="lab-workspace">
    <div className="lab-controls grid grid-2"><label><span className="field-label">Keys</span><input className="input mono" value={keyInput} onChange={(event) => updateKeys(event.target.value)} /></label><label><span className="field-label">Order (maximum children)</span><select className="select" value={order} onChange={(event) => { setTreeOverride(null); setOrder(Number(event.target.value)); setPageReads(0); }}>{[3, 4, 5, 6, 7].map((value) => <option key={value} value={value}>{value}</option>)}</select></label></div>
    <div className="lab-controls grid grid-2"><label><span className="field-label">Key to insert, search, or delete</span><input className="input mono" value={key} onChange={(event) => setKey(event.target.value)} onKeyDown={(event) => { if (event.key === 'Delete' && event.shiftKey) { event.preventDefault(); removeKey(); } }} /></label><div className="button-row"><button type="button" className="button button-primary button-small" onClick={addKey}>Insert</button><button type="button" className="button button-secondary button-small" onClick={search}>Search</button><button type="button" className="button button-secondary button-small" onClick={removeKey}>Delete</button></div></div>
    <div className="lab-controls grid grid-2"><label><span className="field-label">Range low</span><input className="input mono" value={low} onChange={(event) => setLow(event.target.value)} /></label><label><span className="field-label">Range high</span><input className="input mono" value={high} onChange={(event) => setHigh(event.target.value)} /></label></div>
    <div className="button-row"><button type="button" className="button button-secondary button-small" onClick={runRange}>Run range scan</button></div>
    <LabPlaybackControls playing={playing} canStepBack={step > 0} canStepForward={step < keys.length} onPlayPause={() => { if (playing) setPlaying(false); else { setTreeOverride(null); if (step >= keys.length) setStep(0); setPlaying(true); } }} onStepBack={() => { setPlaying(false); setTreeOverride(null); setStep((value) => Math.max(0, value - 1)); }} onStepForward={() => { setPlaying(false); setTreeOverride(null); setStep((value) => Math.min(keys.length, value + 1)); }} onReset={reset} onPreset={loadPreset} onExport={exportState} />
    <div className="lab-telemetry"><span><strong>{tree.height()}</strong> height</span><span><strong>{tree.leaves().length}</strong> leaves</span><span><strong>{tree.sortedKeys().length}/{keys.length}</strong> visible keys</span><span><strong>{pageReads}</strong> reads</span><span><strong>{step}/{keys.length}</strong> playback step</span></div>
    <p className="muted" aria-live="polite">{message}</p>
    <div className="tree-visual" role="region" aria-label="B+ tree visualization" tabIndex={0}><NodeView node={tree.root} /></div>
    <details className="lab-details"><summary>Accessible tree table</summary><LabTable columns={['node', 'parent', 'level', 'type', 'keys', 'children']} rows={nodeRows(tree.root)} /></details>
    <div className="leaf-chain" aria-label="Linked leaves">{tree.leaves().map((leaf, index) => <span key={leaf.id}><strong>{leaf.keys.join(' · ') || '∅'}</strong>{index < tree.leaves().length - 1 && <span aria-hidden="true"> → </span>}</span>)}</div>
    <p className="faint" style={{ fontSize: 12 }}>Teaching model: duplicate keys are ignored. Use Delete (or Shift + Delete in the key field) to remove a key and rebalance the tree. Production B+ trees add page headers, concurrency control, and more detailed physical-page behavior.</p>
  </div>;
}
