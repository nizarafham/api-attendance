import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import { checkIn, checkOut } from "../controllers/attendanceController.js";

const router = express.Router();

router.post("/checkin", authMiddleware, checkIn);
router.post("/checkout", authMiddleware, checkOut);

export default router;
