console.log("Testing SMS controller import...");
import("./controllers/smsController.js")
  .then(() => console.log("✅ SMS Controller imported successfully"))
  .catch(err => console.error("❌ Import error:", err.message));