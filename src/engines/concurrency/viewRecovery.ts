import { parseSchedule, type ScheduleOperation } from './scheduleAnalyzer';

export interface ViewSerializabilityAnalysis {
  viewSerializable: boolean;
  equivalentSerialOrders: string[][];
  unsupportedReason?: string;
}

export type RecoveryViolationKind = 'recoverable' | 'aca' | 'strict';

export interface RecoveryViolation {
  kind: RecoveryViolationKind;
  operation: ScheduleOperation;
  otherTransaction: string;
  message: string;
}

export interface RecoveryAnalysis {
  recoverable: boolean;
  aca: boolean;
  strict: boolean;
  complete: boolean;
  incompleteTransactions: string[];
  violations: RecoveryViolation[];
}

interface ViewSignature {
  reads: Array<{ index: number; source: string }>;
  finalWrites: Map<string, string>;
}

const MAX_VIEW_TRANSACTIONS = 8;

function operationsFrom(input: string | ScheduleOperation[]) {
  return typeof input === 'string' ? parseSchedule(input) : input;
}

function viewSignature(operations: ScheduleOperation[]): ViewSignature {
  const lastWriter = new Map<string, string>();
  const reads: ViewSignature['reads'] = [];
  for (const operation of operations) {
    if (!operation.item || (operation.type !== 'R' && operation.type !== 'W')) continue;
    if (operation.type === 'R') {
      reads.push({ index: operation.index, source: lastWriter.get(operation.item) ?? 'INIT' });
    } else {
      lastWriter.set(operation.item, operation.transaction);
    }
  }
  reads.sort((a, b) => a.index - b.index);
  return { reads, finalWrites: lastWriter };
}

function sameViewSignature(left: ViewSignature, right: ViewSignature) {
  if (left.reads.length !== right.reads.length) return false;
  for (let index = 0; index < left.reads.length; index += 1) {
    const a = left.reads[index];
    const b = right.reads[index];
    if (a.index !== b.index || a.source !== b.source) return false;
  }
  const items = new Set([...left.finalWrites.keys(), ...right.finalWrites.keys()]);
  for (const item of items) {
    if (left.finalWrites.get(item) !== right.finalWrites.get(item)) return false;
  }
  return true;
}

function committedScheduleProblem(operations: ScheduleOperation[]) {
  const byTransaction = new Map<string, ScheduleOperation[]>();
  for (const operation of operations) {
    const current = byTransaction.get(operation.transaction) ?? [];
    current.push(operation);
    byTransaction.set(operation.transaction, current);
  }
  for (const [transaction, transactionOperations] of byTransaction) {
    const terminalOperations = transactionOperations.filter((operation) => operation.type === 'C' || operation.type === 'A');
    if (terminalOperations.length !== 1 || terminalOperations[0].type !== 'C') {
      return `${transaction} needs exactly one COMMIT and no ABORT for view-serializability analysis.`;
    }
    if (transactionOperations.at(-1)?.type !== 'C') {
      return `${transaction} has operations after COMMIT; view analysis requires a complete committed schedule.`;
    }
  }
  return undefined;
}

/**
 * Compares read-from relations and final writes with every serial permutation.
 * This deliberately includes blind writes instead of treating conflict cycles as
 * a sufficient view-serializability verdict. The teaching UI is capped at eight
 * transactions so a pasted schedule cannot cause an unbounded permutation job.
 */
export function analyzeViewSerializability(input: string | ScheduleOperation[]): ViewSerializabilityAnalysis {
  const operations = operationsFrom(input);
  const problem = committedScheduleProblem(operations);
  if (problem) return { viewSerializable: false, equivalentSerialOrders: [], unsupportedReason: problem };

  const transactions = [...new Set(operations.map((operation) => operation.transaction))].sort();
  if (transactions.length > MAX_VIEW_TRANSACTIONS) {
    return {
      viewSerializable: false,
      equivalentSerialOrders: [],
      unsupportedReason: `View analysis supports up to ${MAX_VIEW_TRANSACTIONS} transactions; simplify the schedule to compare serial orders.`,
    };
  }

  const byTransaction = new Map<string, ScheduleOperation[]>();
  for (const transaction of transactions) {
    byTransaction.set(transaction, operations.filter((operation) => operation.transaction === transaction && (operation.type === 'R' || operation.type === 'W')));
  }
  const target = viewSignature(operations);
  const equivalentSerialOrders: string[][] = [];
  const visit = (remaining: string[], current: string[]) => {
    if (remaining.length === 0) {
      const serialOperations = current.flatMap((transaction) => byTransaction.get(transaction) ?? []);
      if (sameViewSignature(target, viewSignature(serialOperations))) equivalentSerialOrders.push(current);
      return;
    }
    for (let index = 0; index < remaining.length; index += 1) {
      const transaction = remaining[index];
      visit(remaining.filter((item) => item !== transaction), [...current, transaction]);
    }
  };
  visit(transactions, []);
  return { viewSerializable: equivalentSerialOrders.length > 0, equivalentSerialOrders };
}

/**
 * Checks the recoverability hierarchy on the operation prefix supplied. ACA
 * rejects reads from uncommitted/aborted writers; strict also rejects writes
 * before the previous writer commits or aborts. Commit violations are checked
 * against every transaction whose value the committing transaction read.
 */
export function analyzeRecoverability(input: string | ScheduleOperation[]): RecoveryAnalysis {
  const operations = operationsFrom(input);
  const committed = new Set<string>();
  const aborted = new Set<string>();
  const finished = new Set<string>();
  const writesByItem = new Map<string, ScheduleOperation[]>();
  const readFrom = new Map<string, Map<string, ScheduleOperation>>();
  const violations: RecoveryViolation[] = [];

  const addViolation = (kind: RecoveryViolationKind, operation: ScheduleOperation, otherTransaction: string, message: string) => {
    violations.push({ kind, operation, otherTransaction, message });
  };

  for (const operation of operations) {
    if ((operation.type === 'R' || operation.type === 'W') && operation.item) {
      const writes = writesByItem.get(operation.item) ?? [];
      const writer = [...writes].reverse().find((write) => !aborted.has(write.transaction));
      if (writer && writer.transaction !== operation.transaction) {
        if (!committed.has(writer.transaction)) {
          if (operation.type === 'R') {
            addViolation('aca', operation, writer.transaction, `${operation.raw} by ${operation.transaction} reads from ${writer.transaction}'s uncommitted or aborted ${writer.raw}.`);
          }
          addViolation('strict', operation, writer.transaction, `${operation.raw} by ${operation.transaction} accesses ${operation.item} before ${writer.transaction} commits or aborts ${writer.raw}.`);
        }
        if (operation.type === 'R') {
          const dependencies = readFrom.get(operation.transaction) ?? new Map<string, ScheduleOperation>();
          if (!dependencies.has(writer.transaction)) dependencies.set(writer.transaction, writer);
          readFrom.set(operation.transaction, dependencies);
        }
      }
      if (operation.type === 'W') writesByItem.set(operation.item, [...writes, operation]);
      continue;
    }

    if (operation.type === 'C' || operation.type === 'A') {
      if (operation.type === 'C') {
        for (const [writer, read] of readFrom.get(operation.transaction) ?? []) {
          if (!committed.has(writer)) {
            addViolation('recoverable', operation, writer, `${operation.raw} commits before ${writer} commits; ${operation.transaction} previously read ${read.raw}.`);
          }
        }
        committed.add(operation.transaction);
      } else {
        aborted.add(operation.transaction);
      }
      finished.add(operation.transaction);
    }
  }

  const transactions = [...new Set(operations.map((operation) => operation.transaction))].sort();
  const incompleteTransactions = transactions.filter((transaction) => !finished.has(transaction));
  const recoverable = !violations.some((violation) => violation.kind === 'recoverable');
  const aca = recoverable && !violations.some((violation) => violation.kind === 'aca' || violation.kind === 'recoverable');
  const strict = aca && !violations.some((violation) => violation.kind === 'strict');
  return { recoverable, aca, strict, complete: incompleteTransactions.length === 0, incompleteTransactions, violations };
}
