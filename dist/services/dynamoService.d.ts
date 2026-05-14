export declare function putItem(item: Record<string, unknown>): Promise<void>;
export declare function getItem(key: Record<string, unknown>): Promise<Record<string, unknown> | null>;
export declare function queryItems(keyCondition: string, expressionValues: Record<string, unknown>, expressionNames?: Record<string, string>, limit?: number, scanIndexForward?: boolean): Promise<Record<string, unknown>[]>;
export declare function scanItems(filterExpression?: string, expressionValues?: Record<string, unknown>, expressionNames?: Record<string, string>): Promise<Record<string, unknown>[]>;
export declare function updateItem(key: Record<string, unknown>, updateExpression: string, expressionValues: Record<string, unknown>, expressionNames?: Record<string, string>): Promise<Record<string, unknown> | null>;
export declare function deleteItem(key: Record<string, unknown>): Promise<void>;
export declare function getLatestRobotRecord(robotId: string): Promise<Record<string, unknown> | null>;
//# sourceMappingURL=dynamoService.d.ts.map