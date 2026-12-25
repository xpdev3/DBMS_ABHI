export interface SqlColumn {
  name: string;
  type: string;
  notNull: boolean;
  primaryKey: boolean;
}

export interface SqlTable {
  name: string;
  columns: SqlColumn[];
}

export interface SqlResult {
  columns: string[];
  values: unknown[][];
}

export interface SqlWorkerResponse {
  id: number;
  ok: boolean;
  error?: string;
  schema?: SqlTable[];
  results?: SqlResult[];
  rowsModified?: number;
}

interface PendingRequest {
  resolve: (response: SqlWorkerResponse) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

/** A small timeout-guarded client for the SQLite Web Worker. */
export class SqlWorkerClient {
  private worker: Worker | null = null;
  private requestId = 0;
  private pending = new Map<number, PendingRequest>();
  hasDatabase = false;

  async load(seed: string): Promise<SqlWorkerResponse> {
    const response = await this.request('load', { seed });
    if (!response.ok) throw new Error(response.error || 'Could not load the dataset.');
    this.hasDatabase = true;
    return response;
  }

  async query(sql: string): Promise<SqlWorkerResponse> {
    const response = await this.request('query', { sql }, 5000);
    if (!response.ok) throw new Error(response.error || 'The query could not be executed.');
    return response;
  }

  dispose() {
    this.worker?.terminate();
    this.worker = null;
    this.hasDatabase = false;
    for (const { reject, timer } of this.pending.values()) {
      clearTimeout(timer);
      reject(new Error('The SQL worker was stopped.'));
    }
    this.pending.clear();
  }

  private ensureWorker() {
    if (this.worker) return;
    const worker = new Worker('/sql/sql.worker.js');
    this.worker = worker;
    worker.onmessage = (event: MessageEvent<SqlWorkerResponse>) => {
      const response = event.data;
      const request = this.pending.get(response.id);
      if (!request) return;
      clearTimeout(request.timer);
      this.pending.delete(response.id);
      request.resolve(response);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      this.dispose();
    };
  }

  private request(type: string, payload: Record<string, unknown>, timeout = 5000): Promise<SqlWorkerResponse> {
    this.ensureWorker();
    const worker = this.worker!;
    const id = ++this.requestId;
    return new Promise<SqlWorkerResponse>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        this.dispose();
        reject(new Error(`The query exceeded ${timeout / 1000}s safety limit. Check for an unbounded query and try again.`));
      }, timeout);
      this.pending.set(id, { resolve, reject, timer });
      worker.postMessage({ id, type, payload });
    });
  }
}
