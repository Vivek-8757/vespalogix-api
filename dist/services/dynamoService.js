"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.putItem = putItem;
exports.getItem = getItem;
exports.queryItems = queryItems;
exports.scanItems = scanItems;
exports.updateItem = updateItem;
exports.deleteItem = deleteItem;
exports.getLatestRobotRecord = getLatestRobotRecord;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamodb_1 = require("../config/dynamodb");
const config_1 = require("../config/config");
const TABLE = config_1.config.aws.dynamoTable;
async function putItem(item) {
    const params = { TableName: TABLE, Item: item };
    await dynamodb_1.ddb.send(new lib_dynamodb_1.PutCommand(params));
}
async function getItem(key) {
    const params = { TableName: TABLE, Key: key };
    const result = await dynamodb_1.ddb.send(new lib_dynamodb_1.GetCommand(params));
    return result.Item ?? null;
}
async function queryItems(keyCondition, expressionValues, expressionNames, limit, scanIndexForward = false) {
    const params = {
        TableName: TABLE,
        KeyConditionExpression: keyCondition,
        ExpressionAttributeValues: expressionValues,
        ExpressionAttributeNames: expressionNames,
        Limit: limit,
        ScanIndexForward: scanIndexForward,
    };
    const result = await dynamodb_1.ddb.send(new lib_dynamodb_1.QueryCommand(params));
    return result.Items ?? [];
}
async function scanItems(filterExpression, expressionValues, expressionNames) {
    const params = {
        TableName: TABLE,
        FilterExpression: filterExpression,
        ExpressionAttributeValues: expressionValues,
        ExpressionAttributeNames: expressionNames,
    };
    const items = [];
    let lastKey;
    do {
        const result = await dynamodb_1.ddb.send(new lib_dynamodb_1.ScanCommand({ ...params, ExclusiveStartKey: lastKey }));
        items.push(...(result.Items ?? []));
        lastKey = result.LastEvaluatedKey;
    } while (lastKey);
    return items;
}
async function updateItem(key, updateExpression, expressionValues, expressionNames) {
    const params = {
        TableName: TABLE,
        Key: key,
        UpdateExpression: updateExpression,
        ExpressionAttributeValues: expressionValues,
        ExpressionAttributeNames: expressionNames,
        ReturnValues: 'ALL_NEW',
    };
    const result = await dynamodb_1.ddb.send(new lib_dynamodb_1.UpdateCommand(params));
    return result.Attributes ?? null;
}
async function deleteItem(key) {
    const params = { TableName: TABLE, Key: key };
    await dynamodb_1.ddb.send(new lib_dynamodb_1.DeleteCommand(params));
}
async function getLatestRobotRecord(robotId) {
    const items = await queryItems('robotId = :robotId', { ':robotId': robotId }, undefined, 1, false);
    return items[0] ?? null;
}
//# sourceMappingURL=dynamoService.js.map