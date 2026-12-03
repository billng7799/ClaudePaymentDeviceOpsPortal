/**
 * Simple in-memory idempotency store.
 * In production this would be Redis or a DB table with TTL.
 */

interface IdempotencyRecord {
  key: string;
  result: unknown;
  createdAt: number;
}

const store = new Map<string, IdempotencyRecord>();
const TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export function getIdempotentResult<T>(key: string): T | null {
  const record = store.get(key);
  if (!record) return null;

  if (Date.now() - record.createdAt > TTL_MS) {
    store.delete(key);
    return null;
  }

  return record.result as T;
}

export function setIdempotentResult(key: string, result: unknown): void {
  store.set(key, {
    key,
    result,
    createdAt: Date.now(),
  });
}

export function clearIdempotencyStore(): void {
  store.clear();
}
