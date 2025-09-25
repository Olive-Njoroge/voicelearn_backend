import Student from "../models/student.js";
import { sendSMS } from "../utils/africasTalking.js";
import { generateMathResponse, generateMathQuestion } from "../services/geminiService.js";
import { validatePhoneNumber, sanitizeInput } from "../utils/validation.js";

export const handleIncomingSMS = async (req, res) => {
  try {
    console.log("🚀 SMS WEBHOOK HIT! Request body:", req.body);
    const { from, text } = req.body;
    
    // Validate input
    if (!from || !text) {
      console.log("Missing required fields - from:", from, "text:", text);
      return res.status(400).json({ error: "Missing required fields" });
    }

    const phoneNumber = validatePhoneNumber(from);
    const sanitizedText = sanitizeInput(text);

    console.log("Incoming SMS:", phoneNumber, sanitizedText);

    // Find or create student
    let student = await Student.findOne({ phone: phoneNumber });
    
    if (!student) {
      student = new Student({ 
        phone: phoneNumber,
        currentQuestion: {
          question: "Hello! What's your name?",
          answer: "NAME_COLLECTION"
        }
      });
      await student.save();
      
      await sendSMS(phoneNumber, "Welcome to Math Buddy! 🎓 What's your name?");
      return res.status(200).send("OK");
    }
    
    // Handle name collection for new students
    if (student.currentQuestion?.answer === "NAME_COLLECTION" && !student.name) {
      student.name = sanitizedText;
      
      // Generate first math question based on student level
      const firstQuestion = await generateMathQuestion(student.level);
      student.currentQuestion = {
        question: firstQuestion.question,
        answer: firstQuestion.answer
      };
      await student.save();
      
      await sendSMS(phoneNumber, `Nice to meet you, ${sanitizedText}! 🌟 Let's start with some math: ${firstQuestion.question}`);
      return res.status(200).send("OK");
    }

    // Process student's answer
    if (student.currentQuestion) {
      await processStudentAnswer(student, sanitizedText, phoneNumber);
    } else {
      // If no current question, generate one based on student level
      const newQuestion = await generateMathQuestion(student.level);
      student.currentQuestion = {
        question: newQuestion.question,
        answer: newQuestion.answer
      };
      await student.save();
      await sendSMS(phoneNumber, `Let's solve: ${newQuestion.question}`);
    }

    res.status(200).send("OK");
  } catch (error) {
    console.error("SMS handling error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const processStudentAnswer = async (student, studentAnswer, phoneNumber) => {
  try {
    const lastQ = student.currentQuestion;
    
    // Handle special commands
    if (studentAnswer.toLowerCase().includes('help')) {
      await sendSMS(phoneNumber, "📚 Commands:\n• Just send the number answer\n• Type 'hint' for a clue\n• Type 'skip' for new question\n• Type 'progress' to see stats\n• Keep practicing! 💪");
      return;
    }
    
    if (studentAnswer.toLowerCase().includes('hint')) {
      await sendSMS(phoneNumber, `💡 Hint for: ${lastQ.question}\nTry breaking it down step by step. What do you think?`);
      return;
    }
    
    if (studentAnswer.toLowerCase().includes('skip')) {
      const newQuestion = await generateMathQuestion(student.level);
      student.currentQuestion = {
        question: newQuestion.question,
        answer: newQuestion.answer
      };
      await student.save();
      await sendSMS(phoneNumber, `No problem! Let's try this one: ${newQuestion.question}`);
      return;
    }

    if (studentAnswer.toLowerCase().includes('progress')) {
      const accuracy = student.totalAttempted > 0 ? Math.round((student.totalCorrect / student.totalAttempted) * 100) : 0;
      await sendSMS(phoneNumber, `📊 Your Progress:\n✅ Correct: ${student.totalCorrect}\n📝 Total: ${student.totalAttempted}\n🎯 Accuracy: ${accuracy}%\n📈 Level: ${Math.round(student.level * 10)/10}\n\nKeep going! 🚀`);
      return;
    }

    // Get AI response
    const aiResponse = await generateMathResponse(
      studentAnswer,
      student.level,
      lastQ.question
    );

    // Check if answer is correct (simple comparison)
    const isCorrect = studentAnswer.toLowerCase().trim() === lastQ.answer.toLowerCase().trim();

    // Update student statistics
    student.totalAttempted += 1;
    if (isCorrect) {
      student.totalCorrect += 1;
      student.level = Math.min(student.level + 0.1, 10); // Gradual level increase
    } else {
      student.level = Math.max(student.level - 0.05, 1); // Slight level decrease
    }

    // Save attempt to history
    student.history.push({
      question: lastQ.question,
      studentAnswer: studentAnswer,
      correctAnswer: lastQ.answer,
      status: isCorrect ? "correct" : "incorrect"
    });

    // Generate next question
    const nextQuestion = await generateMathQuestion(student.level);
    student.currentQuestion = {
      question: nextQuestion.question,
      answer: nextQuestion.answer
    };

    await student.save();

    // Send response to student with emojis and encouragement
    let message;
    if (isCorrect) {
      const encouragements = ["Great job!", "Excellent!", "Perfect!", "Amazing!", "Well done!", "Fantastic!"];
      const randomEncouragement = encouragements[Math.floor(Math.random() * encouragements.length)];
      message = `✅ ${randomEncouragement} ${aiResponse.feedback}\n\n🔢 Next: ${nextQuestion.question}`;
    } else {
      message = `❌ Not quite! The answer was ${lastQ.answer}. ${aiResponse.feedback}\n\n🔄 Try this: ${nextQuestion.question}`;
    }

    await sendSMS(phoneNumber, message);

  } catch (error) {
    console.error("Error processing student answer:", error);
    await sendSMS(phoneNumber, "Sorry, something went wrong. Please try again later.");
  }
};