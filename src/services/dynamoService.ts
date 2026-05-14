import {
  PutCommand, GetCommand, QueryCommand, ScanCommand,
  UpdateCommand, DeleteCommand,
  PutCommandInput, GetCommandInput, QueryCommandInput,
  ScanCommandInput, UpdateCommandInput, DeleteCommandInput,
} from '@aws-sdk/lib-dynamodb';
import { ddb } from '../config/dynamodb';
import { config } from '../config/config';

const TABLE = config.aws.dynamoTable;

// ── Generic put ──────────────────────────────────────────────
export async function putItem(item: Record<string, unknown>): Promise<void> {
  const params: PutCommandInput = { TableName: TABLE, Item: item };
  await ddb.send(new PutCommand(params));
}

// ── Generic get ──────────────────────────────────────────────
export async function getItem(
  key: Record<string, unknown>
): Promise<Record<string, unknown> | null> {
  const params: GetCommandInput = { TableName: TABLE, Key: key };
  const result = await ddb.send(new GetCommand(params));
  return (result.Item as Record<string, unknown>) ?? null;
}

// ── Query by partition key ───────────────────────────────────
export async function queryItems(
  keyCondition: string,
  expressionValues: Record<string, unknown>,
  expressionNames?: Record<string, string>,
  limit?: number,
  scanIndexForward = false
): Promise<Record<string, unknown>[]> {
  const params: QueryCommandInput = {
    TableName:                 TABLE,
    KeyConditionExpression:    keyCondition,
    ExpressionAttributeValues: expressionValues,
    ExpressionAttributeNames:  expressionNames,
    Limit:                     limit,
    ScanIndexForward:          scanIndexForward,
  };
  const result = await ddb.send(new QueryCommand(params));
  return (result.Items as Record<string, unknown>[]) ?? [];
}

// ── Scan (use sparingly — for small tables or analytics) ─────
export async function scanItems(
  filterExpression?: string,
  expressionValues?: Record<string, unknown>,
  expressionNames?: Record<string, string>
): Promise<Record<string, unknown>[]> {
  const params: ScanCommandInput = {
    TableName:                 TABLE,
    FilterExpression:          filterExpression,
    ExpressionAttributeValues: expressionValues,
    ExpressionAttributeNames:  expressionNames,
  };

  const items: Record<string, unknown>[] = [];
  let lastKey: Record<string, unknown> | undefined;

  do {
    const result = await ddb.send(new ScanCommand({ ...params, ExclusiveStartKey: lastKey }));
    items.push(...((result.Items as Record<string, unknown>[]) ?? []));
    lastKey = result.LastEvaluatedKey as Record<string, unknown> | undefined;
  } while (lastKey);

  return items;
}

// ── Update item ──────────────────────────────────────────────
export async function updateItem(
  key: Record<string, unknown>,
  updateExpression: string,
  expressionValues: Record<string, unknown>,
  expressionNames?: Record<string, string>
): Promise<Record<string, unknown> | null> {
  const params: UpdateCommandInput = {
    TableName:                 TABLE,
    Key:                       key,
    UpdateExpression:          updateExpression,
    ExpressionAttributeValues: expressionValues,
    ExpressionAttributeNames:  expressionNames,
    ReturnValues:              'ALL_NEW',
  };
  const result = await ddb.send(new UpdateCommand(params));
  return (result.Attributes as Record<string, unknown>) ?? null;
}

// ── Delete item ──────────────────────────────────────────────
export async function deleteItem(key: Record<string, unknown>): Promise<void> {
  const params: DeleteCommandInput = { TableName: TABLE, Key: key };
  await ddb.send(new DeleteCommand(params));
}

// ── Query latest item for a robotId ─────────────────────────
export async function getLatestRobotRecord(
  robotId: string
): Promise<Record<string, unknown> | null> {
  const items = await queryItems(
    'robotId = :robotId',
    { ':robotId': robotId },
    undefined,
    1,
    false // DESC order (latest first)
  );
  return items[0] ?? null;
}
