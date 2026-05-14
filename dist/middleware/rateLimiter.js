"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.esp32RateLimiter = exports.authRateLimiter = exports.rateLimiter = void 0;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const config_1 = require("../config/config");
const response_1 = require("../utils/response");
exports.rateLimiter = (0, express_rate_limit_1.default)({
    windowMs: config_1.config.rateLimit.windowMs,
    max: config_1.config.rateLimit.max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
        res.status(429).json((0, response_1.errorResponse)('Too many requests — please slow down'));
    },
});
exports.authRateLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 20,
    handler: (_req, res) => {
        res.status(429).json((0, response_1.errorResponse)('Too many login attempts'));
    },
});
exports.esp32RateLimiter = (0, express_rate_limit_1.default)({
    windowMs: 1000,
    max: 10,
    handler: (_req, res) => {
        res.status(429).json((0, response_1.errorResponse)('ESP32 rate limit exceeded'));
    },
});
//# sourceMappingURL=rateLimiter.js.map