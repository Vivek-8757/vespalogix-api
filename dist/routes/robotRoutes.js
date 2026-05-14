"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const robotController_1 = require("../controllers/robotController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authMiddleware, robotController_1.getAllRobots);
router.get('/:robotId', auth_1.authMiddleware, robotController_1.getRobotById);
router.post('/update', auth_1.authMiddleware, robotController_1.updateRobot);
router.post('/create', auth_1.authMiddleware, robotController_1.createRobot);
router.delete('/:robotId', auth_1.authMiddleware, robotController_1.deleteRobot);
exports.default = router;
//# sourceMappingURL=robotRoutes.js.map