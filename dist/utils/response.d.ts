import { ApiResponse } from '../models/types';
export declare function successResponse<T>(message: string, data?: T, meta?: {
    total?: number;
    page?: number;
    limit?: number;
}): ApiResponse<T>;
export declare function errorResponse(message: string, error?: string): ApiResponse;
export declare function formatItem<T>(item: Record<string, unknown>): T;
export declare function toNumber(val: unknown, fallback?: number): number;
export declare const nowISO: () => string;
export declare function paginate<T>(items: T[], page: number, limit: number): T[];
//# sourceMappingURL=response.d.ts.map