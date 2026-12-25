import { useState } from 'react';
import { attributeClosure, candidateKeys, parseDependencies } from '../../engines/normalization/fdEngine';

export default function FdLab() {
  const [attributes, setAttributes] = useState('A, B, C, D');
  const [dependencyInput, setDependencyInput] = useState('A -> B\nB -> C\nC -> D');
  const [start, setStart] = useState('A');
  const [message, setMessage] = useState('Compute a closure or enumerate candidate keys.');
  const [closure, setClosure] = useState<string[]>([]);
  const [keys, setKeys] = useState<string[][]>([]);
  const [error, setError] = useState('');

  const parse = () => {
    const attrs = attributes.split(',').map((item) => item.trim()).filter(Boolean);
    const dependencies = parseDependencies(dependencyInput);
    if (attrs.length === 0) throw new Error('Enter at least one attribute.');
    return { attrs, dependencies };
  };

  const computeClosure = () => {
    try {
      const { attrs, dependencies } = parse();
      const startAttributes = start.split(',').map((item) => item.trim()).filter(Boolean);
      if (startAttributes.some((item) => !attrs.includes(item))) throw new Error('Closure attributes must belong to the relation.');
      setClosure([...attributeClosure(startAttributes, dependencies)].sort());
      setKeys([]);
      setError('');
      setMessage('Closure computed using Armstrong’s axioms.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not compute closure.');
    }
  };

  const computeKeys = () => {
    try {
      const { attrs, dependencies } = parse();
      const nextKeys = candidateKeys(attrs, dependencies);
      setKeys(nextKeys);
      setClosure([]);
      setError('');
      setMessage(`${nextKeys.length} candidate key${nextKeys.length === 1 ? '' : 's'} found.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not find candidate keys.');
    }
  };

  return (
    <div className="lab-workspace">
      <div className="lab-controls grid grid-2">
        <label><span className="field-label">Relation attributes</span><input className="input mono" value={attributes} onChange={(event) => setAttributes(event.target.value)} /></label>
        <label><span className="field-label">Closure starting set</span><input className="input mono" value={start} onChange={(event) => setStart(event.target.value)} /></label>
      </div>
      <label><span className="field-label">Functional dependencies (one per line)</span><textarea className="textarea mono" value={dependencyInput} onChange={(event) => setDependencyInput(event.target.value)} /></label>
      <div className="button-row"><button type="button" className="button button-primary button-small" onClick={computeClosure}>Compute X⁺</button><button type="button" className="button button-secondary button-small" onClick={computeKeys}>Find candidate keys</button></div>
      {error && <div className="callout callout-amber" role="alert">{error}</div>}
      <div className="lab-output" aria-live="polite">
        <div className="row-between"><span className="mono">OUTPUT</span><span className="faint">{message}</span></div>
        {closure.length > 0 && <div><span className="field-label">Attribute closure</span><div className="key-chain">{closure.map((attribute) => <span className="key-chip" key={attribute}>{attribute}</span>)}</div></div>}
        {keys.length > 0 && <div><span className="field-label">Candidate keys</span><div className="stack">{keys.map((key) => <code className="key-solution" key={key.join('')}>{key.join(' + ')}</code>)}</div></div>}
      </div>
    </div>
  );
}
