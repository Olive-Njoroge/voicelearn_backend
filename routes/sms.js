import express from "express";
import { handleIncomingSMS } from "../controllers/smsController.js";

const router = express.Router();

// Test endpoint to verify webhook is reachable
router.get("/webhook", (req, res) => {
  res.json({ 
    message: "SMS webhook is working! 📱", 
    timestamp: new Date().toISOString(),
    method: req.method 
  });
});

// Handle incoming SMS from Africa's Talking
router.post("/webhook", handleIncomingSMS);

// Handle SMS delivery reports (optional but useful for monitoring)
router.post("/delivery", (req, res) => {
  try {
    console.log("📨 SMS Delivery Report:", req.body);
    // You can save delivery status to database here if needed
    res.status(200).send("OK");
  } catch (error) {
    console.error("Error handling delivery report:", error);
    res.status(500).send("Error");
  }
});

export default router;