"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const controlController_1 = require("../controllers/controlController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/start', auth_1.authMiddleware, controlController_1.startRobot);
router.post('/stop', auth_1.authMiddleware, controlController_1.stopRobot);
router.post('/emergency', auth_1.authMiddleware, controlController_1.emergencyStop);
router.post('/forklift/up', auth_1.authMiddleware, controlController_1.forkliftUp);
router.post('/forklift/down', auth_1.authMiddleware, controlController_1.forkliftDown);
exports.default = router;
//# sourceMappingURL=controlRoutes.js.map