import { generateMathQuestion } from '../services/geminiService.js';

console.log("🧮 Testing Dynamic Math Question Generation...\n");

async function testQuestionGeneration() {
  try {
    console.log("🔹 Level 1 (Beginner) Questions:");
    for (let i = 0; i < 3; i++) {
      const q1 = await generateMathQuestion(1);
      console.log(`   ${q1.question} → Answer: ${q1.answer}`);
    }

    console.log("\n🔹 Level 4 (Intermediate) Questions:");
    for (let i = 0; i < 3; i++) {
      const q4 = await generateMathQuestion(4);
      console.log(`   ${q4.question} → Answer: ${q4.answer}`);
    }

    console.log("\n🔹 Level 8 (Advanced) Questions:");
    for (let i = 0; i < 3; i++) {
      const q8 = await generateMathQuestion(8);
      console.log(`   ${q8.question} → Answer: ${q8.answer}`);
    }

    console.log("\n✅ Question generation working! Now your AI will create diverse, level-appropriate math problems!");
    
  } catch (error) {
    console.error("❌ Test failed:", error);
  }
}

testQuestionGeneration();