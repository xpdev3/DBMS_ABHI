import { SqlWorkerClient, type SqlResult, type SqlSessionOptions, type SqlTable, type SqlWorkerResponse } from './sqlWorker';

export type SqlEngineId = 'sqlite' | 'pglite' | 'duckdb';

export interface SqlEngineClient {
  readonly engine: SqlEngineId;
  hasDatabase: boolean;
  load(seed: string, options?: SqlSessionOptions): Promise<SqlWorkerResponse>;
  query(sql: string): Promise<SqlWorkerResponse>;
  explain?(sql: string): Promise<SqlWorkerResponse>;
  dispose(): void;
}

interface WorkerRequest {
  id: number;
  type: 'load' | 'query' | 'explain' | 'schema';
  payload?: Record<string, unknown>;
}

interface PendingRequest {
  resolve: (response: SqlWorkerResponse) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

/** Timeout-guarded client for the lazy PGlite and DuckDB workers. */
export class WorkerSqlEngineClient implements SqlEngineClient {
  readonly engine: Exclude<SqlEngineId, 'sqlite'>;
  hasDatabase = false;
  private worker: Worker | null = null;
  private requestId = 0;
  private pending = new Map<number, PendingRequest>();

  constructor(engine: Exclude<SqlEngineId, 'sqlite'>) {
    this.engine = engine;
  }

  async load(seed: string, options: SqlSessionOptions = {}): Promise<SqlWorkerResponse> {
    const response = await this.request('load', { seed, ...options }, 30_000);
    if (!response.ok) throw new Error(response.error || `Could not load the ${this.engine} dataset.`);
    this.hasDatabase = true;
    return response;
  }

  async query(sql: string): Promise<SqlWorkerResponse> {
    const response = await this.request('query', { sql }, 5_000);
    if (!response.ok) throw new Error(response.error || 'The query could not be executed.');
    return response;
  }

  async explain(sql: string): Promise<SqlWorkerResponse> {
    const response = await this.request('explain', { sql }, 10_000);
    if (!response.ok) throw new Error(response.error || 'The execution plan could not be generated.');
    return response;
  }

  dispose() {
    this.worker?.terminate();
    this.worker = null;
    this.hasDatabase = false;
    for (const { reject, timer } of this.pending.values()) {
      clearTimeout(timer);
      reject(new Error('The SQL engine worker was stopped.'));
    }
    this.pending.clear();
  }

  private ensureWorker() {
    if (this.worker) return;
    const worker = this.engine === 'pglite'
      ? new Worker(new URL('../workers/pglite.worker.ts', import.meta.url), { type: 'module' })
      : new Worker(new URL('../workers/duckdb.worker.ts', import.meta.url), { type: 'module' });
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
      const error = new Error(event.message || `The ${this.engine} worker could not start.`);
      worker.terminate();
      this.worker = null;
      this.hasDatabase = false;
      for (const [id, request] of this.pending) {
        clearTimeout(request.timer);
        this.pending.delete(id);
        request.reject(error);
      }
    };
  }

  private request(type: WorkerRequest['type'], payload: Record<string, unknown>, timeout: number): Promise<SqlWorkerResponse> {
    this.ensureWorker();
    const worker = this.worker!;
    const id = ++this.requestId;
    return new Promise<SqlWorkerResponse>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        this.dispose();
        reject(new Error(`The ${this.engine} query exceeded ${timeout / 1000}s safety limit. Check for an unbounded query and try again.`));
      }, timeout);
      this.pending.set(id, { resolve, reject, timer });
      worker.postMessage({ id, type, payload } satisfies WorkerRequest);
    });
  }
}

export function createSqlEngineClient(engine: SqlEngineId): SqlEngineClient {
  return engine === 'sqlite' ? new SqlWorkerClient() : new WorkerSqlEngineClient(engine);
}

export type { SqlResult, SqlTable, SqlWorkerResponse };
