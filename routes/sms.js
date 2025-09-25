import express from "express";
import { handleIncomingSMS } from "../controllers/smsController.js";

const router = express.Router();

// Handle incoming SMS from Africa's Talking
router.post("/webhook", handleIncomingSMS);

export default router;