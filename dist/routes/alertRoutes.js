"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const alertController_1 = require("../controllers/alertController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/', auth_1.authMiddleware, alertController_1.createAlert);
router.get('/', auth_1.authMiddleware, alertController_1.getAlerts);
exports.default = router;
//# sourceMappingURL=alertRoutes.js.map