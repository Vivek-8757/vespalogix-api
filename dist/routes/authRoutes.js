"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const authController_1 = require("../controllers/authController");
const auth_1 = require("../middleware/auth");
const rateLimiter_1 = require("../middleware/rateLimiter");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
router.post('/login', rateLimiter_1.authRateLimiter, [(0, express_validator_1.body)('email').isEmail(), (0, express_validator_1.body)('password').notEmpty()], errorHandler_1.validateRequest, authController_1.login);
router.get('/verify', auth_1.authMiddleware, authController_1.verifyToken);
exports.default = router;
//# sourceMappingURL=authRoutes.js.map