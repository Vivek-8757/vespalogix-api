import { ApiResponse } from '../models/types';

/** Build a standardized success response */
export function successResponse<T>(
  message: string,
  data?: T,
  meta?: { total?: number; page?: number; limit?: number }
): ApiResponse<T> {
  return {
    success: true,
    message,
    data,
    meta: { ...meta, timestamp: new Date().toISOString() },
  };
}

/** Build a standardized error response */
export function errorResponse(message: string, error?: string): ApiResponse {
  return {
    success: false,
    message,
    error,
    meta: { timestamp: new Date().toISOString() },
  };
}

/** Format DynamoDB items — strip DynamoDB type wrappers if any */
export function formatItem<T>(item: Record<string, unknown>): T {
  return item as T;
}

/** Safe number cast */
export function toNumber(val: unknown, fallback = 0): number {
  const n = Number(val);
  return isNaN(n) ? fallback : n;
}

/** ISO timestamp */
export const nowISO = (): string => new Date().toISOString();

/** Paginate an array */
export function paginate<T>(items: T[], page: number, limit: number): T[] {
  const start = (page - 1) * limit;
  return items.slice(start, start + limit);
}
