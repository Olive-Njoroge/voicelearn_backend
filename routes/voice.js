import express from "express";
import { 
  handleIncomingCall, 
  processVoiceAnswer, 
  handleCallEnd 
} from "../controllers/voiceController.js";

const router = express.Router();

// Handle incoming voice calls from Africa's Talking
router.post("/call", handleIncomingCall);

// Process recorded voice answers
router.post("/process-answer", processVoiceAnswer);

// Handle call completion
router.post("/call-end", handleCallEnd);

// TTS endpoint for dynamic messages
router.get("/tts", (req, res) => {
  const { message } = req.query;
  if (!message) {
    return res.status(400).json({ error: "Message parameter required" });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="woman" language="en-US">${message}</Say>
</Response>`;

  res.set('Content-Type', 'application/xml');
  res.send(xml);
});

export default router;