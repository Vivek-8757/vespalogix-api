"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const analyticsController_1 = require("../controllers/analyticsController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/battery', auth_1.authMiddleware, analyticsController_1.batteryAnalytics);
router.get('/activity', auth_1.authMiddleware, analyticsController_1.activityAnalytics);
router.get('/sensors', auth_1.authMiddleware, analyticsController_1.sensorAnalytics);
exports.default = router;
//# sourceMappingURL=analyticsRoutes.js.map