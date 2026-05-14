import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { config } from './config';
import { logger } from '../utils/logger';

// ── Build DynamoDB client options ────────────────────────────
const clientOptions: ConstructorParameters<typeof DynamoDBClient>[0] = {
  region: config.aws.region,
};

// Inject credentials only when explicitly provided (non-empty)
if (config.aws.accessKeyId && config.aws.secretAccessKey) {
  clientOptions.credentials = {
    accessKeyId:     config.aws.accessKeyId,
    secretAccessKey: config.aws.secretAccessKey,
  };
}

// Local DynamoDB override (for docker-compose with DynamoDB Local)
if (config.aws.endpoint) {
  clientOptions.endpoint = config.aws.endpoint;
}

// ── Raw DynamoDB client ──────────────────────────────────────
const dynamoClient = new DynamoDBClient(clientOptions);

// ── Document client (handles marshalling automatically) ──────
export const ddb = DynamoDBDocumentClient.from(dynamoClient, {
  marshallOptions: {
    removeUndefinedValues: true,
    convertEmptyValues: false,
  },
  unmarshallOptions: {
    wrapNumbers: false,
  },
});

// ── Test connectivity on startup ─────────────────────────────
export async function testDynamoConnection(): Promise<void> {
  try {
    const { ListTablesCommand } = await import('@aws-sdk/client-dynamodb');
    await dynamoClient.send(new ListTablesCommand({}));
    logger.info(`[DynamoDB] Connected — Table: ${config.aws.dynamoTable}`);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    logger.warn(`[DynamoDB] Could not connect: ${msg} — running in demo mode`);
  }
}

export { dynamoClient };
