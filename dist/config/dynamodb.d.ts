import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
declare const dynamoClient: DynamoDBClient;
export declare const ddb: DynamoDBDocumentClient;
export declare function testDynamoConnection(): Promise<void>;
export { dynamoClient };
//# sourceMappingURL=dynamodb.d.ts.map