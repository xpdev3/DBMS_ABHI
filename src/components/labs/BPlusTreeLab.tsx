import { useMemo, useState } from 'react';
import { BPlusTree, type BPlusTreeNode } from '../../engines/storage/bplustree';

function parseKeys(value: string) {
  return value.split(/[\s,]+/).map(Number).filter(Number.isFinite);
}

function NodeView({ node }: { node: BPlusTreeNode }) {
  return (
    <div className={`tree-node ${node.leaf ? 'is-leaf' : ''}`}>
      <div className="tree-node-label">{node.leaf ? 'LEAF' : 'INTERNAL'} · {node.id}</div>
      <div className="tree-keys">{node.keys.length ? node.keys.map((key) => <span key={key}>{key}</span>) : <span className="faint">empty</span>}</div>
      {!node.leaf && <div className="tree-children">{node.children.map((child) => <NodeView node={child} key={child.id} />)}</div>}
    </div>
  );
}

export default function BPlusTreeLab() {
  const [keyInput, setKeyInput] = useState('9, 3, 7, 1, 8, 5, 2, 6, 4');
  const [order, setOrder] = useState(4);
  const [key, setKey] = useState('5');
  const [low, setLow] = useState('2');
  const [high, setHigh] = useState('7');
  const [message, setMessage] = useState('Insert a key or run a range scan.');
  const tree = useMemo(() => new BPlusTree(order, parseKeys(keyInput)), [keyInput, order]);

  const addKey = () => {
    const value = Number(key);
    if (!Number.isFinite(value)) {
      setMessage('Enter a finite numeric key.');
      return;
    }
    setKeyInput((current) => [...new Set([...parseKeys(current), value])].join(', '));
    setMessage(`Inserted ${value}. The tree was rebuilt with the new key set.`);
  };

  return (
    <div className="lab-workspace">
      <div className="lab-controls grid grid-2">
        <label><span className="field-label">Keys</span><input className="input mono" value={keyInput} onChange={(event) => setKeyInput(event.target.value)} /></label>
        <label><span className="field-label">Order (maximum children)</span><select className="select" value={order} onChange={(event) => setOrder(Number(event.target.value))}>{[3, 4, 5, 6, 7].map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
      </div>
      <div className="lab-controls grid grid-2">
        <label><span className="field-label">Key to insert or search</span><input className="input mono" value={key} onChange={(event) => setKey(event.target.value)} /></label>
        <div className="button-row"><button type="button" className="button button-primary button-small" onClick={addKey}>Insert</button><button type="button" className="button button-secondary button-small" onClick={() => setMessage(`Search ${key}: ${tree.search(Number(key)) ? 'found' : 'not found'} · ${tree.pageReads} page read(s)`)}>Search</button></div>
      </div>
      <div className="lab-controls grid grid-2">
        <label><span className="field-label">Range low</span><input className="input mono" value={low} onChange={(event) => setLow(event.target.value)} /></label>
        <label><span className="field-label">Range high</span><input className="input mono" value={high} onChange={(event) => setHigh(event.target.value)} /></label>
      </div>
      <div className="button-row"><button type="button" className="button button-secondary button-small" onClick={() => setMessage(`Range [${low}, ${high}] → [${tree.rangeScan(Number(low), Number(high)).join(', ')}]`)}>Run range scan</button><button type="button" className="button button-secondary button-small" onClick={() => { setKeyInput('1, 2, 3, 4, 5, 6, 7, 8, 9'); setMessage('Loaded sequential keys.'); }}>Sequential preset</button></div>
      <div className="lab-telemetry"><span><strong>{tree.height()}</strong> height</span><span><strong>{tree.leaves().length}</strong> leaves</span><span><strong>{tree.sortedKeys().length}</strong> keys</span><span><strong>{tree.pageReads}</strong> reads</span></div>
      <p className="muted" aria-live="polite">{message}</p>
      <div className="tree-visual"><NodeView node={tree.root} /></div>
      <div className="leaf-chain" aria-label="Linked leaves">{tree.leaves().map((leaf, index) => <span key={leaf.id}><strong>{leaf.keys.join(' · ') || '∅'}</strong>{index < tree.leaves().length - 1 && <span aria-hidden="true"> → </span>}</span>)}</div>
      <p className="faint" style={{ fontSize: 12 }}>Teaching model: duplicate keys are ignored. Production B+ trees add page headers, occupancy rules, concurrency control, and more detailed split behavior.</p>
    </div>
  );
}
