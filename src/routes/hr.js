import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import { isHR } from "../middleware/role.js";
import { getReport } from "../controllers/hrController.js";

const router = express.Router();

// hanya bisa diakses HR/Admin
router.get("/report", authMiddleware, isHR, getReport);

export default router;
