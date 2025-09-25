import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Generate a fresh math question based on student level
export const generateMathQuestion = async (studentLevel = 1) => {
  try {
    const prompt = `
      Generate ONE math question appropriate for a ${studentLevel >= 1 && studentLevel <= 3 ? 'beginner' : 
      studentLevel <= 6 ? 'intermediate' : 'advanced'} level student (aged 8-12).
      
      Level ${studentLevel} guidelines:
      - Level 1-3: Single digit addition/subtraction (1+2, 5-3)
      - Level 4-6: Two digit addition, simple multiplication (12+8, 3×4, 15-7)  
      - Level 7-10: Division, fractions, word problems (36÷4, 1/2 + 1/4)
      
      Return ONLY valid JSON:
      {
        "question": "math problem here", 
        "answer": "numeric answer only"
      }
    `;

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const textResponse = result.response.text();
    
    const cleanedResponse = textResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const questionData = JSON.parse(cleanedResponse);
    
    if (!questionData.question || !questionData.answer) {
      throw new Error("Invalid question format");
    }
    
    return questionData;
    
  } catch (error) {
    console.error("Error generating question:", error);
    
    // Fallback: Generate level-appropriate question
    return generateFallbackQuestion(studentLevel);
  }
};

// Fallback question generator
const generateFallbackQuestion = (level) => {
  if (level <= 3) {
    // Beginner: Single digit addition/subtraction
    const num1 = Math.floor(Math.random() * 9) + 1;
    const num2 = Math.floor(Math.random() * 9) + 1;
    const operation = Math.random() > 0.5 ? '+' : '-';
    
    if (operation === '+') {
      return { question: `${num1} + ${num2} = ?`, answer: (num1 + num2).toString() };
    } else {
      const larger = Math.max(num1, num2);
      const smaller = Math.min(num1, num2);
      return { question: `${larger} - ${smaller} = ?`, answer: (larger - smaller).toString() };
    }
  } else if (level <= 6) {
    // Intermediate: Two digit addition, simple multiplication
    const operations = ['+', '-', '×'];
    const operation = operations[Math.floor(Math.random() * operations.length)];
    
    if (operation === '×') {
      const num1 = Math.floor(Math.random() * 9) + 1;
      const num2 = Math.floor(Math.random() * 9) + 1;
      return { question: `${num1} × ${num2} = ?`, answer: (num1 * num2).toString() };
    } else {
      const num1 = Math.floor(Math.random() * 90) + 10;
      const num2 = Math.floor(Math.random() * 90) + 10;
      
      if (operation === '+') {
        return { question: `${num1} + ${num2} = ?`, answer: (num1 + num2).toString() };
      } else {
        const larger = Math.max(num1, num2);
        const smaller = Math.min(num1, num2);
        return { question: `${larger} - ${smaller} = ?`, answer: (larger - smaller).toString() };
      }
    }
  } else {
    // Advanced: Division, larger numbers
    const operations = ['÷', '×'];
    const operation = operations[Math.floor(Math.random() * operations.length)];
    
    if (operation === '÷') {
      const divisor = Math.floor(Math.random() * 9) + 2;
      const result = Math.floor(Math.random() * 10) + 1;
      const dividend = divisor * result;
      return { question: `${dividend} ÷ ${divisor} = ?`, answer: result.toString() };
    } else {
      const num1 = Math.floor(Math.random() * 20) + 10;
      const num2 = Math.floor(Math.random() * 9) + 2;
      return { question: `${num1} × ${num2} = ?`, answer: (num1 * num2).toString() };
    }
  }
};

export const generateMathResponse = async (question, studentAnswer, correctAnswer, studentLevel = 1) => {
  try {
    const prompt = `
      You are a math tutor for children aged 8-12.
      Current student level: ${studentLevel} (1=beginner, 10=advanced)
      
      The student just attempted this question:
      Question: ${question}
      Student's Answer: ${studentAnswer}
      Correct Answer: ${correctAnswer}
      
      Instructions:
      - If correct: praise them briefly, explain why it's right, and generate ONE slightly harder question appropriate for their level.
      - If wrong: explain gently using simple examples or real-life objects, then generate 1 easier practice question.
      - Keep feedback under 100 characters for SMS limits.
      - Questions should be arithmetic appropriate for their level.
      
      Return ONLY valid JSON in this exact format:
      {
        "status": "correct" or "wrong",
        "feedback": "brief explanation here",
        "new_questions": [
          {"question": "math problem here", "answer": "numeric answer"}
        ]
      }
    `;

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const textResponse = result.response.text();
    
    // Clean the response to ensure it's valid JSON
    const cleanedResponse = textResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    const aiReply = JSON.parse(cleanedResponse);
    
    // Validate response structure
    if (!aiReply.status || !aiReply.feedback || !aiReply.new_questions) {
      throw new Error("Invalid AI response structure");
    }
    
    // Ensure status is valid
    if (!["correct", "wrong"].includes(aiReply.status)) {
      aiReply.status = studentAnswer.toLowerCase().trim() === correctAnswer.toLowerCase().trim() ? "correct" : "wrong";
    }

    return aiReply;

  } catch (error) {
    console.error("Gemini API error:", error);
    
    // Fallback response
    const isCorrect = studentAnswer.toLowerCase().trim() === correctAnswer.toLowerCase().trim();
    
    let nextQuestion, nextAnswer;
    if (isCorrect) {
      const num1 = Math.floor(Math.random() * 10) + 1;
      const num2 = Math.floor(Math.random() * 10) + 1;
      nextQuestion = `${num1} + ${num2} = ?`;
      nextAnswer = (num1 + num2).toString();
    } else {
      nextQuestion = question;
      nextAnswer = correctAnswer;
    }
    
    return {
      status: isCorrect ? "correct" : "wrong",
      feedback: isCorrect 
        ? "Great job! 🎉" 
        : `Not quite. The answer is ${correctAnswer}. Try again!`,
      new_questions: [{
        question: nextQuestion,
        answer: nextAnswer
      }]
    };
  }
};