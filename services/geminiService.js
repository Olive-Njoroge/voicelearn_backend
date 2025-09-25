import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini AI with error handling
let genAI;
try {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY not found in environment variables');
    }
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    console.log('✅ Gemini AI initialized successfully');
} catch (error) {
    console.error('❌ Gemini AI initialization failed:', error.message);
}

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

// Enhanced fallback question generator with better variety
const generateFallbackQuestion = (level) => {
    const safeLevel = Math.max(1, Math.min(10, Number(level) || 1));
    
    if (safeLevel <= 3) {
        // Beginner: Single digit addition/subtraction
        const num1 = Math.floor(Math.random() * 9) + 1;
        const num2 = Math.floor(Math.random() * 9) + 1;
        const operation = Math.random() > 0.5 ? '+' : '-';
        
        if (operation === '+') {
            return { question: `What is ${num1} + ${num2}?`, answer: (num1 + num2).toString() };
        } else {
            const larger = Math.max(num1, num2);
            const smaller = Math.min(num1, num2);
            return { question: `What is ${larger} - ${smaller}?`, answer: (larger - smaller).toString() };
        }
    } else if (safeLevel <= 6) {
        // Intermediate: Two digit addition, simple multiplication
        const operations = ['+', '-', '×'];
        const operation = operations[Math.floor(Math.random() * operations.length)];
        
        if (operation === '×') {
            const num1 = Math.floor(Math.random() * 9) + 1;
            const num2 = Math.floor(Math.random() * 9) + 1;
            return { question: `What is ${num1} × ${num2}?`, answer: (num1 * num2).toString() };
        } else {
            const num1 = Math.floor(Math.random() * 90) + 10;
            const num2 = Math.floor(Math.random() * 50) + 10;
            
            if (operation === '+') {
                return { question: `What is ${num1} + ${num2}?`, answer: (num1 + num2).toString() };
            } else {
                const larger = Math.max(num1, num2);
                const smaller = Math.min(num1, num2);
                return { question: `What is ${larger} - ${smaller}?`, answer: (larger - smaller).toString() };
            }
        }
    } else {
        // Advanced: Division, larger numbers
        const operations = ['÷', '×'];
        const operation = operations[Math.floor(Math.random() * operations.length)];
        
        if (operation === '÷') {
            const divisor = Math.floor(Math.random() * 8) + 2;
            const result = Math.floor(Math.random() * 15) + 1;
            const dividend = divisor * result;
            return { question: `What is ${dividend} ÷ ${divisor}?`, answer: result.toString() };
        } else {
            const num1 = Math.floor(Math.random() * 20) + 10;
            const num2 = Math.floor(Math.random() * 9) + 2;
            return { question: `What is ${num1} × ${num2}?`, answer: (num1 * num2).toString() };
        }
    }
};

// Helper function to get a random fallback question
function getRandomFallbackQuestion() {
    return generateFallbackQuestion(Math.floor(Math.random() * 5) + 1);
}

// Helper function to check if answer is correct (with better type safety)
function checkAnswer(studentAnswer, correctAnswer) {
    try {
        // Remove whitespace and convert to lowercase for comparison
        const student = String(studentAnswer || '').trim().toLowerCase();
        const correct = String(correctAnswer || '').trim().toLowerCase();
        
        // Try exact string match first
        if (student === correct) {
            return true;
        }
        
        // Try numeric comparison
        const studentNum = parseFloat(student);
        const correctNum = parseFloat(correct);
        
        if (!isNaN(studentNum) && !isNaN(correctNum)) {
            // Allow small floating point differences
            return Math.abs(studentNum - correctNum) < 0.01;
        }
        
        return false;
    } catch (error) {
        console.error('Error checking answer:', error);
        return false;
    }
}

// Export helper functions for testing
export { checkAnswer, getRandomFallbackQuestion, generateFallbackQuestion };

export async function generateMathResponse(studentAnswer, studentLevel, question) {
    try {
        // Ensure inputs are properly typed and safe
        const answerStr = String(studentAnswer || '').trim();
        const questionStr = String(question || '').trim();
        const level = Math.max(1, Math.min(10, Number(studentLevel) || 1));
        
        if (!answerStr) {
            return {
                feedback: "Please provide an answer! 📝 Type your response and send it.",
                question: questionStr || "What is 2 + 2?",
                correctAnswer: "4"
            };
        }

        if (!genAI) {
            // Use simple fallback responses when Gemini isn't available
            console.log('🔄 Using fallback response (Gemini not available)');
            return generateFallbackResponse(answerStr, questionStr, level);
        }

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        
        const prompt = `You are an encouraging math tutor for children. A student answered "${answerStr}" to "${questionStr}".
        
        Generate a brief response (under 100 chars) that:
        - Is encouraging regardless of correctness
        - Uses a friendly emoji
        - Provides helpful feedback
        
        Then create a new math question appropriate for level ${level} (1=easy, 10=hard).
        
        Return ONLY this JSON format:
        {"feedback": "Great job! 🎉", "question": "What is 3 + 4?", "correctAnswer": "7"}`;

        const result = await model.generateContent(prompt);
        const response = result.response;
        let text = response.text().trim();
        
        // Clean up the response text
        text = text.replace(/```json|```/g, '').trim();
        
        try {
            const parsed = JSON.parse(text);
            if (parsed.feedback && parsed.question && parsed.correctAnswer) {
                console.log('✅ Generated response via Gemini');
                return {
                    feedback: parsed.feedback,
                    question: parsed.question,
                    correctAnswer: String(parsed.correctAnswer).trim()
                };
            }
        } catch (parseError) {
            console.error('❌ Failed to parse Gemini response:', parseError.message);
        }
        
        // If parsing fails, use fallback
        console.log('🔄 Using fallback response (parsing failed)');
        return generateFallbackResponse(answerStr, questionStr, level);
        
    } catch (error) {
        console.error('Gemini API error:', error);
        console.log('🔄 Using fallback response (API error)');
        return generateFallbackResponse(studentAnswer, question, studentLevel);
    }
}

// Helper function to generate fallback responses
function generateFallbackResponse(studentAnswer, currentQuestion, level) {
    const answerStr = String(studentAnswer || '').trim();
    
    // Try to extract the correct answer from the current question
    let correctAnswer = "5"; // default fallback
    
    // Simple pattern matching for common question formats
    const questionStr = String(currentQuestion || '').toLowerCase();
    
    // Look for "= ?" pattern and try to solve simple math
    if (questionStr.includes('+ 3') && questionStr.includes('2')) {
        correctAnswer = "5";
    } else if (questionStr.includes('× 2') && questionStr.includes('3')) {
        correctAnswer = "6";
    } else if (questionStr.includes('- 4') && questionStr.includes('7')) {
        correctAnswer = "3";
    }
    
    // Check if answer is correct
    const isCorrect = answerStr === correctAnswer || 
                     answerStr === correctAnswer.toLowerCase();
    
    // Generate encouraging feedback
    const encouragements = [
        "Great effort! 🌟", "Keep it up! 💪", "You're learning! 📚", 
        "Nice try! 👍", "Good thinking! 🤔", "Well done! ✨"
    ];
    
    const feedback = isCorrect 
        ? encouragements[Math.floor(Math.random() * encouragements.length)]
        : `The answer is ${correctAnswer}. ${encouragements[Math.floor(Math.random() * encouragements.length)]}`;
    
    // Generate next question based on level
    const nextQuestion = generateLevelAppropriateQuestion(level);
    
    return {
        feedback: feedback,
        question: nextQuestion.question,
        correctAnswer: nextQuestion.answer
    };
}

// Helper function to generate level-appropriate questions
function generateLevelAppropriateQuestion(level) {
    const questions = [
        // Level 1-3: Basic addition/subtraction
        { question: "What is 2 + 3?", answer: "5" },
        { question: "What is 5 - 2?", answer: "3" },
        { question: "What is 1 + 4?", answer: "5" },
        { question: "What is 6 - 1?", answer: "5" },
        // Level 4-6: Larger numbers
        { question: "What is 12 + 8?", answer: "20" },
        { question: "What is 15 - 7?", answer: "8" },
        { question: "What is 3 × 4?", answer: "12" },
        // Level 7-10: More complex
        { question: "What is 24 ÷ 6?", answer: "4" },
        { question: "What is 9 × 7?", answer: "63" },
        { question: "What is 45 - 18?", answer: "27" }
    ];
    
    // Select questions based on level
    let availableQuestions;
    if (level <= 3) {
        availableQuestions = questions.slice(0, 4);
    } else if (level <= 6) {
        availableQuestions = questions.slice(2, 7);
    } else {
        availableQuestions = questions.slice(5);
    }
    
    return availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
}