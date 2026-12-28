import { describe, expect, it } from 'vitest';
import { recoverAries, type AriesRecoveryInput, type RecoveryLogRecord } from '../../src/engines/recovery/aries';

const updates: RecoveryLogRecord[] = [
  { lsn: 1, type: 'UPDATE', tx: 'T1', page: 'A', before: 1000, after: 900 },
  { lsn: 2, type: 'UPDATE', tx: 'T1', page: 'B', before: 500, after: 600 },
];

function resume(input: AriesRecoveryInput) {
  let current = input;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const result = recoverAries(current);
    if (result.complete) return result;
    current = { pages: result.diskPages, pageLsns: result.pageLsns, log: result.log, crashAfterWrites: 1 };
  }
  throw new Error('Recovery did not converge.');
}

describe('ARIES-style recovery kernel', () => {
  it('undoes an incomplete transfer and repeats history when needed', () => {
    const result = recoverAries({ pages: { A: 900, B: 500 }, pageLsns: { A: 1 }, log: updates });
    expect(result.complete).toBe(true);
    expect(result.diskPages).toEqual({ A: 1000, B: 500 });
    expect(result.redo.map((record) => record.lsn)).toEqual([2]);
    expect(result.clrs).toHaveLength(2);
    expect(result.log.some((record) => record.type === 'ABORT' && record.tx === 'T1')).toBe(true);
  });

  it('preserves committed work when data pages were lost', () => {
    const result = recoverAries({
      pages: { A: 1000, B: 500 },
      pageLsns: {},
      log: [...updates, { lsn: 3, type: 'COMMIT', tx: 'T1' }],
    });
    expect(result.diskPages).toEqual({ A: 900, B: 600 });
    expect(result.undo).toHaveLength(0);
    expect(result.analysis.winners).toEqual(['T1']);
  });

  it('resumes after a crash during redo', () => {
    const result = resume({ pages: { A: 1000, B: 500 }, pageLsns: {}, log: updates, crashAfterWrites: 1 });
    expect(result.diskPages).toEqual({ A: 1000, B: 500 });
    expect(result.log.filter((record) => record.type === 'CLR')).toHaveLength(2);
  });

  it('resumes after repeated crashes during undo without duplicate compensation', () => {
    const result = resume({ pages: { A: 900, B: 600 }, pageLsns: { A: 1, B: 2 }, log: updates, crashAfterWrites: 1 });
    expect(result.diskPages).toEqual({ A: 1000, B: 500 });
    expect(result.log.filter((record) => record.type === 'CLR')).toHaveLength(2);
  });

  it('keeps a committed transaction while rolling back another loser', () => {
    const log: RecoveryLogRecord[] = [
      { lsn: 1, type: 'UPDATE', tx: 'T1', page: 'A', before: 0, after: 10 },
      { lsn: 2, type: 'UPDATE', tx: 'T2', page: 'B', before: 0, after: 20 },
      { lsn: 3, type: 'COMMIT', tx: 'T1' },
      { lsn: 4, type: 'UPDATE', tx: 'T2', page: 'A', before: 10, after: 15 },
    ];
    const result = recoverAries({ pages: { A: 15, B: 20 }, pageLsns: { A: 4, B: 2 }, log });
    expect(result.diskPages).toEqual({ A: 10, B: 0 });
    expect(result.analysis.winners).toEqual(['T1']);
    expect(result.analysis.losers).toEqual(['T2']);
  });

  it('does not undo again after a completed ABORT and CLR chain', () => {
    const log: RecoveryLogRecord[] = [
      { lsn: 1, type: 'UPDATE', tx: 'T1', page: 'A', before: 10, after: 20 },
      { lsn: 2, type: 'CLR', tx: 'T1', page: 'A', before: 20, after: 10, undoNextLsn: 0 },
      { lsn: 3, type: 'ABORT', tx: 'T1' },
    ];
    const result = recoverAries({ pages: { A: 10 }, pageLsns: { A: 2 }, log });
    expect(result.complete).toBe(true);
    expect(result.diskPages).toEqual({ A: 10 });
    expect(result.clrs).toHaveLength(0);
    expect(result.log.filter((record) => record.type === 'CLR')).toHaveLength(1);
  });

  it('can inject a crash at every recovery write boundary', () => {
    for (let crashAfterWrites = 0; crashAfterWrites <= 6; crashAfterWrites += 1) {
      const first = recoverAries({ pages: { A: 1000, B: 500 }, pageLsns: {}, log: updates, crashAfterWrites });
      const final = first.complete ? first : recoverAries({ pages: first.diskPages, pageLsns: first.pageLsns, log: first.log });
      expect(final.complete).toBe(true);
      expect(final.diskPages).toEqual({ A: 1000, B: 500 });
    }
  });
});
