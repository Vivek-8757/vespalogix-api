"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const rfidController_1 = require("../controllers/rfidController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/scan', auth_1.esp32AuthMiddleware, rfidController_1.saveRFIDScan);
router.get('/logs/:robotId', auth_1.authMiddleware, rfidController_1.getRFIDLogs);
exports.default = router;
//# sourceMappingURL=rfidRoutes.js.map