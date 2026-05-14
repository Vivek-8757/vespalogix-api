"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = login;
exports.verifyToken = verifyToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../config/config");
const response_1 = require("../utils/response");
const logger_1 = require("../utils/logger");
async function login(req, res, next) {
    try {
        const { email, password } = req.body;
        if (email !== config_1.config.auth.adminEmail || password !== config_1.config.auth.adminPass) {
            res.status(401).json((0, response_1.errorResponse)('Invalid email or password'));
            return;
        }
        const payload = { userId: 'admin-001', email, role: 'admin' };
        const token = jsonwebtoken_1.default.sign(payload, config_1.config.auth.jwtSecret, { expiresIn: config_1.config.auth.jwtExpiry });
        logger_1.logger.info(`[Auth] Login: ${email}`);
        res.json((0, response_1.successResponse)('Login successful', { token, expiresIn: config_1.config.auth.jwtExpiry, user: payload }));
    }
    catch (err) {
        next(err);
    }
}
function verifyToken(req, res) {
    res.json((0, response_1.successResponse)('Token valid', { user: req.user }));
}
//# sourceMappingURL=authController.js.map