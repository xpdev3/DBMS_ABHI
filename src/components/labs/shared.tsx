import type { ReactNode } from 'react';

export function LabField({ label, children }: { label: string; children: ReactNode }) {
  return <label className="lab-field"><span className="field-label">{label}</span>{children}</label>;
}

export function LabTable({ columns, rows }: { columns: string[]; rows: Record<string, string | number | null>[] }) {
  if (rows.length === 0) return <p className="muted">No rows match this operation.</p>;
  return <div className="table-wrap" role="region" aria-label="Lab data table" tabIndex={0}><table><thead><tr>{columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead><tbody>{rows.map((row, rowIndex) => <tr key={rowIndex}>{columns.map((column) => <td className={row[column] === null ? 'null-value' : ''} key={column}>{row[column] === null ? 'NULL' : String(row[column])}</td>)}</tr>)}</tbody></table></div>;
}

export function StepControls({ step, count, onChange, onReset, label = 'Step' }: { step: number; count: number; onChange: (step: number) => void; onReset: () => void; label?: string }) {
  return <div className="button-row"><button type="button" className="button button-secondary button-small" onClick={() => onChange(Math.max(0, step - 1))} disabled={step === 0}>← Back</button><button type="button" className="button button-primary button-small" onClick={() => onChange(Math.min(count - 1, step + 1))} disabled={step >= count - 1}>Next {label.toLowerCase()} →</button><button type="button" className="button button-secondary button-small" onClick={onReset}>Reset</button><span className="faint">{step + 1}/{count}</span></div>;
}

export function LabPlaybackControls({ playing, canStepBack, canStepForward, onPlayPause, onStepBack, onStepForward, onReset, onExport, onPreset }: { playing: boolean; canStepBack: boolean; canStepForward: boolean; onPlayPause: () => void; onStepBack: () => void; onStepForward: () => void; onReset: () => void; onExport: () => void; onPreset?: () => void }) {
  return <div className="button-row lab-playback-controls" aria-label="Lab playback controls"><button type="button" className="button button-primary button-small" onClick={onPlayPause}>{playing ? 'Pause' : 'Play'}</button><button type="button" className="button button-secondary button-small" onClick={onStepBack} disabled={!canStepBack}>Step back</button><button type="button" className="button button-secondary button-small" onClick={onStepForward} disabled={!canStepForward}>Step forward</button><button type="button" className="button button-secondary button-small" onClick={onReset}>Reset</button>{onPreset && <button type="button" className="button button-secondary button-small" onClick={onPreset}>Load preset</button>}<button type="button" className="button button-secondary button-small" onClick={onExport}>Export state JSON</button></div>;
}

export function LabNote({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'warning' | 'success' }) {
  return <div className={`callout ${tone === 'warning' ? 'callout-amber' : tone === 'success' ? 'callout-green' : ''}`}><p className="muted">{children}</p></div>;
}
