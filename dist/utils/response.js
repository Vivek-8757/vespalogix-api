"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.nowISO = void 0;
exports.successResponse = successResponse;
exports.errorResponse = errorResponse;
exports.formatItem = formatItem;
exports.toNumber = toNumber;
exports.paginate = paginate;
function successResponse(message, data, meta) {
    return {
        success: true,
        message,
        data,
        meta: { ...meta, timestamp: new Date().toISOString() },
    };
}
function errorResponse(message, error) {
    return {
        success: false,
        message,
        error,
        meta: { timestamp: new Date().toISOString() },
    };
}
function formatItem(item) {
    return item;
}
function toNumber(val, fallback = 0) {
    const n = Number(val);
    return isNaN(n) ? fallback : n;
}
const nowISO = () => new Date().toISOString();
exports.nowISO = nowISO;
function paginate(items, page, limit) {
    const start = (page - 1) * limit;
    return items.slice(start, start + limit);
}
//# sourceMappingURL=response.js.map