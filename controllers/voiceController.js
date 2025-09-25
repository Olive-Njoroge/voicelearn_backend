import Student from "../models/student.js";
import VoiceService from "../utils/voiceService.js";
import { generateMathResponse, generateMathQuestion } from "../services/geminiService.js";
import { validatePhoneNumber, sanitizeInput } from "../utils/validation.js";

export const handleIncomingCall = async (req, res) => {
  try {
    console.log("Voice call received:", req.body);
    const { from, sessionId } = req.body;
    
    if (!from) {
      return res.status(400).json({ error: "Missing phone number" });
    }

    const phoneNumber = validatePhoneNumber(from);
    
    // Find or create student
    let student = await Student.findOne({ phone: phoneNumber });
    
    if (!student) {
      // New student - ask for name
      const welcomeMessage = "Welcome to Math Buddy! I'm your AI tutor. What's your name?";
      const xmlResponse = VoiceService.generateTTSResponse(welcomeMessage, 'record');
      
      // Store session for tracking
      student = new Student({ 
        phone: phoneNumber,
        currentQuestion: {
          question: "NAME_COLLECTION",
          answer: "waiting_for_name"
        },
        sessions: [{
          sessionId,
          startTime: new Date(),
          channel: 'voice'
        }]
      });
      await student.save();
      
      res.set('Content-Type', 'application/xml');
      return res.send(xmlResponse);
    }

    // Existing student - start with greeting
    const greeting = student.name 
      ? `Hello ${student.name}! Ready for some math practice?`
      : `Welcome back! Let's practice some math.`;
    
    // Generate fresh question based on student level
    const mathQuestion = await generateMathQuestion(student.level);

    student.currentQuestion = {
      question: mathQuestion.question,
      answer: mathQuestion.answer
    };
    await student.save();

    const fullMessage = `${greeting} Here's your question: ${mathQuestion.question}`;
    const xmlResponse = VoiceService.generateTTSResponse(fullMessage, 'record');
    
    res.set('Content-Type', 'application/xml');
    res.send(xmlResponse);

  } catch (error) {
    console.error("Voice call handling error:", error);
    const errorResponse = VoiceService.generateTTSResponse(
      "Sorry, something went wrong. Please try calling again later."
    );
    res.set('Content-Type', 'application/xml');
    res.send(errorResponse);
  }
};

export const processVoiceAnswer = async (req, res) => {
  try {
    console.log("Processing voice answer:", req.body);
    const { from, recordingUrl, sessionId } = req.body;
    
    const phoneNumber = validatePhoneNumber(from);
    const student = await Student.findOne({ phone: phoneNumber });
    
    if (!student) {
      const errorResponse = VoiceService.generateTTSResponse(
        "Sorry, I couldn't find your session. Please call again."
      );
      res.set('Content-Type', 'application/xml');
      return res.send(errorResponse);
    }

    // Process the recorded speech
    let spokenText;
    try {
      const speechResult = await VoiceService.processStudentSpeech(recordingUrl);
      spokenText = speechResult.text;
    } catch (error) {
      const retryResponse = VoiceService.generateTTSResponse(
        "Sorry, I didn't catch that. Can you repeat your answer?",
        'record'
      );
      res.set('Content-Type', 'application/xml');
      return res.send(retryResponse);
    }

    // Handle name collection
    if (student.currentQuestion?.question === "NAME_COLLECTION") {
      student.name = sanitizeInput(spokenText);
      
      // Generate first math question based on student level
      const firstQuestion = await generateMathQuestion(student.level);
      student.currentQuestion = {
        question: firstQuestion.question,
        answer: firstQuestion.answer
      };
      await student.save();
      
      const response = `Nice to meet you, ${student.name}! Let's start with math. ${firstQuestion.question}`;
      const xmlResponse = VoiceService.generateTTSResponse(response, 'record');
      
      res.set('Content-Type', 'application/xml');
      return res.send(xmlResponse);
    }

    // Process math answer
    const studentAnswer = VoiceService.parseMathAnswer(spokenText);
    const currentQuestion = student.currentQuestion;
    
    if (!currentQuestion) {
      const errorResponse = VoiceService.generateTTSResponse(
        "Let me give you a new question. What is 2 plus 3?"
      );
      res.set('Content-Type', 'application/xml');
      return res.send(errorResponse);
    }

    // Check if answer is correct
    const isCorrect = studentAnswer.toLowerCase().trim() === currentQuestion.answer.toLowerCase().trim();
    
    // Update student progress
    student.totalAttempted += 1;
    if (isCorrect) {
      student.totalCorrect += 1;
      student.level = Math.min(student.level + 0.1, 10);
    }

    // Generate AI feedback and next question
    const aiResponse = await generateMathResponse(
      studentAnswer,
      student.level,
      currentQuestion.question
    );

    // Update current question
    student.currentQuestion = {
      question: aiResponse.question,
      answer: aiResponse.correctAnswer
    };

    // Save progress
    await student.save();

    // Create voice response
    const feedbackMessage = isCorrect 
      ? `Excellent! ${aiResponse.feedback} Now try this: ${aiResponse.question}`
      : `Not quite. ${aiResponse.feedback} Let's try: ${aiResponse.question}`;

    const xmlResponse = VoiceService.generateTTSResponse(feedbackMessage, 'record');
    
    res.set('Content-Type', 'application/xml');
    res.send(xmlResponse);

  } catch (error) {
    console.error("Error processing voice answer:", error);
    const errorResponse = VoiceService.generateTTSResponse(
      "Sorry, something went wrong. Let me give you a new question."
    );
    res.set('Content-Type', 'application/xml');
    res.send(errorResponse);
  }
};

export const handleCallEnd = async (req, res) => {
  try {
    const { from, sessionId, duration } = req.body;
    const phoneNumber = validatePhoneNumber(from);
    
    // Update session end time
    const student = await Student.findOne({ phone: phoneNumber });
    if (student && student.sessions) {
      const session = student.sessions.find(s => s.sessionId === sessionId);
      if (session) {
        session.endTime = new Date();
        session.duration = duration;
        await student.save();
      }
    }

    res.status(200).json({ message: "Call ended" });
  } catch (error) {
    console.error("Error handling call end:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};