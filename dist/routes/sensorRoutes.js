"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const sensorController_1 = require("../controllers/sensorController");
const auth_1 = require("../middleware/auth");
const rateLimiter_1 = require("../middleware/rateLimiter");
const router = (0, express_1.Router)();
router.post('/update', rateLimiter_1.esp32RateLimiter, auth_1.esp32AuthMiddleware, sensorController_1.updateSensors);
router.get('/:robotId', auth_1.authMiddleware, sensorController_1.getSensorHistory);
exports.default = router;
//# sourceMappingURL=sensorRoutes.js.map