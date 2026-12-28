export type RecoveryRecordType = 'UPDATE' | 'COMMIT' | 'ABORT' | 'CLR';

export interface RecoveryLogRecord {
  lsn: number;
  type: RecoveryRecordType;
  tx: string;
  page?: string;
  /** Value before/after the update. CLRs use after for the undone value. */
  before?: number;
  after?: number;
  /** Previous log record for this transaction that still needs undo. */
  undoNextLsn?: number;
}

export interface AriesRecoveryInput {
  /** On-disk values at the crash, before recovery starts. */
  pages: Record<string, number>;
  /** Durable log through the crash. Records must have unique increasing LSNs. */
  log: RecoveryLogRecord[];
  /** Last log LSN present on each disk page. Omit to assume every update is flushed. */
  pageLsns?: Record<string, number>;
  /** Simulate a second crash after this many redo/undo page writes. */
  crashAfterWrites?: number;
}

export interface RecoveryAnalysis {
  winners: string[];
  losers: string[];
  lastLsns: Record<string, number>;
  pageLsns: Record<string, number>;
}

export interface AriesRecoveryResult {
  complete: boolean;
  crashed: boolean;
  diskPages: Record<string, number>;
  /** State immediately after the redo phase, or the current state after a crash. */
  redoPages: Record<string, number>;
  pageLsns: Record<string, number>;
  log: RecoveryLogRecord[];
  analysis: RecoveryAnalysis;
  redo: RecoveryLogRecord[];
  undo: RecoveryLogRecord[];
  clrs: RecoveryLogRecord[];
}

function previousLsn(log: RecoveryLogRecord[], tx: string, lsn: number) {
  let previous = 0;
  for (const record of log) {
    if (record.tx === tx && record.lsn < lsn) previous = Math.max(previous, record.lsn);
  }
  return previous;
}

function analyze(log: RecoveryLogRecord[], pageLsns: Record<string, number>): RecoveryAnalysis {
  const committed = new Set<string>();
  const transactions = new Set<string>();
  const lastLsns: Record<string, number> = {};
  for (const record of log) {
    transactions.add(record.tx);
    lastLsns[record.tx] = Math.max(lastLsns[record.tx] ?? 0, record.lsn);
    if (record.type === 'COMMIT') committed.add(record.tx);
  }
  return {
    winners: [...committed].sort(),
    losers: [...transactions].filter((tx) => !committed.has(tx)).sort(),
    lastLsns,
    pageLsns: { ...pageLsns },
  };
}

function result(
  complete: boolean,
  crashed: boolean,
  pages: Record<string, number>,
  redoPages: Record<string, number>,
  pageLsns: Record<string, number>,
  log: RecoveryLogRecord[],
  analysis: RecoveryAnalysis,
  redo: RecoveryLogRecord[],
  undo: RecoveryLogRecord[],
): AriesRecoveryResult {
  return { complete, crashed, diskPages: { ...pages }, redoPages: { ...redoPages }, pageLsns: { ...pageLsns }, log: [...log], analysis, redo: [...redo], undo: [...undo], clrs: [...undo] };
}

/**
 * A compact ARIES-style recovery kernel for teaching. It repeats history during
 * redo, then walks each loser backwards and writes CLRs during undo. A crash
 * after a write returns the exact disk/log state needed for the next attempt;
 * callers can inject another crash and repeat until `complete` is true.
 */
export function recoverAries(input: AriesRecoveryInput): AriesRecoveryResult {
  const log = [...input.log].sort((a, b) => a.lsn - b.lsn);
  const pages = { ...input.pages };
  const pageLsns = input.pageLsns ? { ...input.pageLsns } : {};
  if (!input.pageLsns) {
    for (const record of log) {
      if ((record.type === 'UPDATE' || record.type === 'CLR') && record.page) pageLsns[record.page] = record.lsn;
    }
  }
  const analysis = analyze(log, pageLsns);
  const redo: RecoveryLogRecord[] = [];
  const undo: RecoveryLogRecord[] = [];
  const crashAfter = Math.max(0, Math.floor(input.crashAfterWrites ?? Number.POSITIVE_INFINITY));
  let writes = 0;
  const shouldCrash = () => writes >= crashAfter;
  const crashedResult = (redoPages: Record<string, number>) => result(false, true, pages, redoPages, pageLsns, log, analysis, redo, undo);
  if (shouldCrash()) return crashedResult(pages);

  // Redo repeats every logged update/CLR whose page LSN is behind the log.
  for (const record of log) {
    if ((record.type !== 'UPDATE' && record.type !== 'CLR') || !record.page) continue;
    if ((pageLsns[record.page] ?? 0) >= record.lsn) continue;
    if (typeof record.after !== 'number') throw new Error(`Recovery record ${record.lsn} has no after value.`);
    pages[record.page] = record.after;
    pageLsns[record.page] = record.lsn;
    redo.push(record);
    writes += 1;
    if (shouldCrash()) return crashedResult(pages);
  }
  const redoPages = { ...pages };

  // Each cursor follows the transaction's undo chain. New CLRs are appended to
  // the durable log, so a crash during undo resumes without repeating a CLR.
  const cursors = new Map<string, number>();
  const aborted = new Set(log.filter((record) => record.type === 'ABORT').map((record) => record.tx));
  for (const tx of analysis.losers) {
    const last = [...log].reverse().find((record) => record.tx === tx);
    if (last) cursors.set(tx, last.lsn);
  }
  let nextLsn = Math.max(0, ...log.map((record) => record.lsn)) + 1;

  while (cursors.size > 0) {
    let selected: string | undefined;
    for (const [tx, lsn] of cursors) {
      if (!selected || lsn > cursors.get(selected)! || (lsn === cursors.get(selected) && tx < selected)) selected = tx;
    }
    if (!selected) break;
    const cursor = cursors.get(selected)!;
    const record = log.find((item) => item.tx === selected && item.lsn === cursor);
    if (!record) {
      const previous = previousLsn(log, selected, cursor);
      if (previous) cursors.set(selected, previous);
      else cursors.delete(selected);
      continue;
    }

    if (record.type === 'UPDATE') {
      if (!record.page || typeof record.before !== 'number' || typeof record.after !== 'number') {
        throw new Error(`Update record ${record.lsn} is incomplete.`);
      }
      const previous = previousLsn(log, selected, record.lsn);
      const clr: RecoveryLogRecord = {
        lsn: nextLsn++,
        type: 'CLR',
        tx: selected,
        page: record.page,
        before: record.after,
        after: record.before,
        undoNextLsn: previous,
      };
      log.push(clr);
      undo.push(clr);
      pages[record.page] = record.before;
      pageLsns[record.page] = clr.lsn;
      writes += 1;
      if (previous) cursors.set(selected, previous);
      else cursors.delete(selected);
      if (shouldCrash()) return crashedResult(redoPages);
      if (!cursors.has(selected) && !aborted.has(selected)) {
        log.push({ lsn: nextLsn++, type: 'ABORT', tx: selected });
      }
      continue;
    }

    if (record.type === 'CLR') {
      const previous = record.undoNextLsn ?? previousLsn(log, selected, record.lsn);
      if (previous) cursors.set(selected, previous);
      else cursors.delete(selected);
    } else {
      const previous = previousLsn(log, selected, record.lsn);
      if (previous) cursors.set(selected, previous);
      else cursors.delete(selected);
    }
    if (!cursors.has(selected) && !aborted.has(selected)) {
      log.push({ lsn: nextLsn++, type: 'ABORT', tx: selected });
    }
  }

  return result(true, false, pages, redoPages, pageLsns, log, analysis, redo, undo);
}
