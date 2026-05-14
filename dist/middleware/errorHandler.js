"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateRequest = validateRequest;
exports.errorHandler = errorHandler;
exports.notFoundHandler = notFoundHandler;
const express_validator_1 = require("express-validator");
const response_1 = require("../utils/response");
const logger_1 = require("../utils/logger");
function validateRequest(req, res, next) {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array().map(e => ({ field: e.type, message: e.msg })),
            meta: { timestamp: new Date().toISOString() },
        });
        return;
    }
    next();
}
function errorHandler(err, req, res, _next) {
    logger_1.logger.error(`[ErrorHandler] ${req.method} ${req.path} — ${err.message}`, { stack: err.stack });
    const statusCode = err.statusCode ?? 500;
    res.status(statusCode).json((0, response_1.errorResponse)(err.message || 'Internal server error', process.env.NODE_ENV === 'development' ? err.stack : undefined));
}
function notFoundHandler(req, res) {
    res.status(404).json((0, response_1.errorResponse)(`Route not found: ${req.method} ${req.path}`));
}
//# sourceMappingURL=errorHandler.js.map