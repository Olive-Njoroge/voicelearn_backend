import express from "express";
import { generateMathQuestion, generateMathResponse } from "../services/geminiService.js";

const router = express.Router();

// Direct AI math question solver
router.post("/solve", async (req, res) => {
  try {
    const { question } = req.body;
    
    if (!question) {
      return res.status(400).json({ 
        success: false, 
        error: "Question is required" 
      });
    }

    // Use the AI to solve the math problem
    const aiResponse = await generateMathResponse("", 5, question);
    
    // Try to extract answer from AI response or calculate directly
    let answer = "Unable to calculate";
    let solution = "Please check the question format";

    // Simple math parser for basic operations
    const mathResult = solveMathProblem(question);
    if (mathResult.success) {
      answer = mathResult.answer;
      solution = mathResult.solution;
    }

    res.json({
      success: true,
      data: {
        question: question.trim(),
        answer: answer,
        solution: solution,
        aiResponse: aiResponse.feedback || "AI processing complete"
      }
    });

  } catch (error) {
    console.error("AI solve error:", error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to solve problem" 
    });
  }
});

// Generate a new math question
router.post("/generate", async (req, res) => {
  try {
    const { level = 5, type = "mixed" } = req.body;
    
    const question = await generateMathQuestion(level);
    
    res.json({
      success: true,
      data: {
        question: question.question,
        answer: question.answer,
        level: level,
        type: type
      }
    });

  } catch (error) {
    console.error("AI generate error:", error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to generate question" 
    });
  }
});

// Simple math problem solver
function solveMathProblem(questionStr) {
  try {
    const cleanQuestion = questionStr.replace(/[=?]/g, '').trim();
    
    // Handle basic arithmetic operations
    if (cleanQuestion.match(/^\d+\s*[\+\-\*\/÷]\s*\d+$/)) {
      // Replace division symbol if needed
      let expression = cleanQuestion.replace(/÷/g, '/');
      
      // Basic validation and calculation
      const result = Function('"use strict"; return (' + expression + ')')();
      
      if (typeof result === 'number' && !isNaN(result)) {
        return {
          success: true,
          answer: result.toString(),
          solution: `${cleanQuestion} = ${result}`
        };
      }
    }
    
    // Handle word problems or more complex expressions
    const numbers = cleanQuestion.match(/\d+/g);
    if (numbers && numbers.length >= 2) {
      const num1 = parseInt(numbers[0]);
      const num2 = parseInt(numbers[1]);
      
      if (cleanQuestion.includes('÷') || cleanQuestion.toLowerCase().includes('divide')) {
        const result = num1 / num2;
        return {
          success: true,
          answer: result.toString(),
          solution: `${num1} ÷ ${num2} = ${result}`
        };
      }
      
      if (cleanQuestion.includes('×') || cleanQuestion.includes('*') || cleanQuestion.toLowerCase().includes('multiply')) {
        const result = num1 * num2;
        return {
          success: true,
          answer: result.toString(),
          solution: `${num1} × ${num2} = ${result}`
        };
      }
      
      if (cleanQuestion.includes('+') || cleanQuestion.toLowerCase().includes('add')) {
        const result = num1 + num2;
        return {
          success: true,
          answer: result.toString(),
          solution: `${num1} + ${num2} = ${result}`
        };
      }
      
      if (cleanQuestion.includes('-') || cleanQuestion.toLowerCase().includes('subtract')) {
        const result = num1 - num2;
        return {
          success: true,
          answer: result.toString(),
          solution: `${num1} - ${num2} = ${result}`
        };
      }
    }
    
    return {
      success: false,
      answer: "Unable to solve",
      solution: "Please use format like '12 ÷ 4' or '15 × 3'"
    };
    
  } catch (error) {
    return {
      success: false,
      answer: "Error in calculation",
      solution: "Please check the question format"
    };
  }
}

export default router;