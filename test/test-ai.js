import { generateMathResponse } from '../services/geminiService.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Test the AI functionality
async function testAI() {
  console.log('🤖 Testing Gemini AI Math Tutor...\n');
  
  const testCases = [
    {
      question: "2 + 3 = ?",
      studentAnswer: "5",
      correctAnswer: "5",
      level: 1
    },
    {
      question: "7 + 4 = ?",
      studentAnswer: "10",
      correctAnswer: "11",
      level: 1
    },
    {
      question: "12 × 3 = ?",
      studentAnswer: "36",
      correctAnswer: "36",
      level: 3
    }
  ];

  for (let i = 0; i < testCases.length; i++) {
    const test = testCases[i];
    console.log(`\n--- Test ${i + 1} ---`);
    console.log(`Question: ${test.question}`);
    console.log(`Student Answer: ${test.studentAnswer}`);
    console.log(`Correct Answer: ${test.correctAnswer}`);
    console.log(`Student Level: ${test.level}`);
    
    try {
      const response = await generateMathResponse(
        test.question,
        test.studentAnswer,
        test.correctAnswer,
        test.level
      );
      
      console.log('\n🤖 AI Response:');
      console.log(`Status: ${response.status}`);
      console.log(`Feedback: ${response.feedback}`);
      console.log(`Next Question: ${response.new_questions[0].question}`);
      console.log(`Answer: ${response.new_questions[0].answer}`);
      
    } catch (error) {
      console.error('❌ Error:', error.message);
    }
    
    console.log('\n' + '='.repeat(50));
  }
}

testAI().catch(console.error);