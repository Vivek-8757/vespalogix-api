"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
exports.esp32AuthMiddleware = esp32AuthMiddleware;
exports.optionalAuth = optionalAuth;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../config/config");
const response_1 = require("../utils/response");
function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
        res.status(401).json((0, response_1.errorResponse)('Unauthorized — Bearer token required'));
        return;
    }
    const token = authHeader.slice(7);
    try {
        const payload = jsonwebtoken_1.default.verify(token, config_1.config.auth.jwtSecret);
        req.user = payload;
        next();
    }
    catch (err) {
        res.status(401).json((0, response_1.errorResponse)('Unauthorized — Invalid or expired token'));
    }
}
function esp32AuthMiddleware(req, res, next) {
    const key = req.headers['x-api-key'];
    if (key !== config_1.config.auth.apiKey) {
        res.status(401).json((0, response_1.errorResponse)('Unauthorized — Invalid ESP32 API key'));
        return;
    }
    next();
}
function optionalAuth(req, _res, next) {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
        try {
            req.user = jsonwebtoken_1.default.verify(authHeader.slice(7), config_1.config.auth.jwtSecret);
        }
        catch {
        }
    }
    next();
}
//# sourceMappingURL=auth.js.map