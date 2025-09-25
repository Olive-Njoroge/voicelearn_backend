#!/usr/bin/env node

// Demo Two-Way SMS Conversation Flow (without external APIs)
// This shows exactly how your SMS system works conversationally

import Student from '../models/student.js';
import connectDB from '../config/db.js';
import { generateMathQuestion, generateMathResponse } from '../services/geminiService.js';
import dotenv from 'dotenv';

dotenv.config();

// Mock SMS service for demo
class MockSMSService {
  constructor() {
    this.conversationLog = [];
  }

  async sendSMS(phoneNumber, message) {
    const timestamp = new Date().toLocaleTimeString();
    console.log(`\n📱 [${timestamp}] SMS TO ${phoneNumber}:`);
    console.log(`💬 "${message}"`);
    
    this.conversationLog.push({
      timestamp,
      direction: 'outgoing',
      phoneNumber,
      message
    });
    
    return { success: true, messageId: `mock-${Date.now()}` };
  }

  simulateIncomingSMS(phoneNumber, message) {
    const timestamp = new Date().toLocaleTimeString();
    console.log(`\n📱 [${timestamp}] SMS FROM ${phoneNumber}:`);
    console.log(`💭 "${message}"`);
    
    this.conversationLog.push({
      timestamp,
      direction: 'incoming',
      phoneNumber,
      message
    });
  }

  printConversationSummary() {
    console.log('\n📊 CONVERSATION SUMMARY');
    console.log('=' .repeat(50));
    this.conversationLog.forEach((log, index) => {
      const direction = log.direction === 'incoming' ? '📩 RECEIVED' : '📤 SENT';
      console.log(`${index + 1}. [${log.timestamp}] ${direction}: ${log.message}`);
    });
  }
}

// Mock the sendSMS function
const mockSMS = new MockSMSService();
const originalSendSMS = (await import('../utils/africasTalking.js')).sendSMS;

// Simulate SMS controller logic
const simulateHandleIncomingSMS = async (phoneNumber, messageText) => {
  try {
    console.log('\n🔄 Processing incoming SMS...');
    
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
      
      await mockSMS.sendSMS(phoneNumber, "🎓 Welcome to Math Buddy! What's your name?");
      return;
    }
    
    // Handle name collection
    if (student.currentQuestion?.answer === "NAME_COLLECTION" && !student.name) {
      student.name = messageText.trim();
      
      // Generate first math question
      const firstQuestion = await generateMathQuestion(student.level);
      student.currentQuestion = {
        question: firstQuestion.question,
        answer: firstQuestion.answer
      };
      await student.save();
      
      await mockSMS.sendSMS(phoneNumber, `Nice to meet you, ${student.name}! 🌟 Let's start with math: ${firstQuestion.question}`);
      return;
    }

    // Handle special commands
    const lowerMessage = messageText.toLowerCase().trim();
    
    if (lowerMessage.includes('help')) {
      await mockSMS.sendSMS(phoneNumber, "📚 Commands:\n• Just send the number answer\n• Type 'hint' for a clue\n• Type 'skip' for new question\n• Type 'progress' to see stats\n• Keep practicing! 💪");
      return;
    }
    
    if (lowerMessage.includes('hint')) {
      await mockSMS.sendSMS(phoneNumber, `💡 Hint for: ${student.currentQuestion.question}\nTry breaking it down step by step. What do you think?`);
      return;
    }
    
    if (lowerMessage.includes('skip')) {
      const newQuestion = await generateMathQuestion(student.level);
      student.currentQuestion = {
        question: newQuestion.question,
        answer: newQuestion.answer
      };
      await student.save();
      await mockSMS.sendSMS(phoneNumber, `No problem! Let's try this one: ${newQuestion.question}`);
      return;
    }

    if (lowerMessage.includes('progress')) {
      const accuracy = student.totalAttempted > 0 ? Math.round((student.totalCorrect / student.totalAttempted) * 100) : 0;
      await mockSMS.sendSMS(phoneNumber, `📊 Your Progress:\n✅ Correct: ${student.totalCorrect}\n📝 Total: ${student.totalAttempted}\n🎯 Accuracy: ${accuracy}%\n📈 Level: ${Math.round(student.level * 10)/10}\n\nKeep going! 🚀`);
      return;
    }

    // Process math answer
    const studentAnswer = messageText.trim();
    const currentQuestion = student.currentQuestion;
    
    if (!currentQuestion) {
      const newQuestion = await generateMathQuestion(student.level);
      student.currentQuestion = {
        question: newQuestion.question,
        answer: newQuestion.answer
      };
      await student.save();
      await mockSMS.sendSMS(phoneNumber, `Let's solve: ${newQuestion.question}`);
      return;
    }

    // Check if answer is correct
    const isCorrect = studentAnswer.toLowerCase() === currentQuestion.answer.toLowerCase();

    // Update student statistics
    student.totalAttempted += 1;
    if (isCorrect) {
      student.totalCorrect += 1;
      student.level = Math.min(student.level + 0.1, 10);
    } else {
      student.level = Math.max(student.level - 0.05, 1);
    }

    // Save attempt to history
    student.history.push({
      question: currentQuestion.question,
      studentAnswer: studentAnswer,
      correctAnswer: currentQuestion.answer,
      status: isCorrect ? "correct" : "incorrect"
    });

    // Generate next question and AI feedback
    const nextQuestion = await generateMathQuestion(student.level);
    const aiResponse = await generateMathResponse(currentQuestion.question, studentAnswer, currentQuestion.answer);
    
    student.currentQuestion = {
      question: nextQuestion.question,
      answer: nextQuestion.answer
    };

    await student.save();

    // Send response with encouragement
    let message;
    if (isCorrect) {
      const encouragements = ["Great job!", "Excellent!", "Perfect!", "Amazing!", "Well done!", "Fantastic!"];
      const randomEncouragement = encouragements[Math.floor(Math.random() * encouragements.length)];
      message = `✅ ${randomEncouragement} ${aiResponse}\n\n🔢 Next: ${nextQuestion.question}`;
    } else {
      message = `❌ Not quite! The answer was ${currentQuestion.answer}. ${aiResponse}\n\n🔄 Try this: ${nextQuestion.question}`;
    }

    await mockSMS.sendSMS(phoneNumber, message);

  } catch (error) {
    console.error('❌ Error processing SMS:', error.message);
    await mockSMS.sendSMS(phoneNumber, "Sorry, something went wrong. Please try again! 🔄");
  }
};

// Main demo function
const demoTwoWaySMS = async () => {
  try {
    console.log('🎭 DEMO: Two-Way SMS Conversation Flow');
    console.log('📱 Shortcode: 23604 (Your sandbox number)');
    console.log('=' .repeat(60));
    console.log('This demo shows how your SMS system works conversationally');
    console.log('without needing valid API keys.\n');
    
    // Connect to database
    await connectDB();
    console.log('✅ Connected to MongoDB\n');
    
    const testPhone = '+254712345678';
    
    // Clean up any existing test student
    await Student.deleteOne({ phone: testPhone });
    console.log('🧹 Cleaned up test data\n');
    
    console.log('🎬 Starting conversation simulation...\n');
    
    // Simulate the complete conversation flow
    
    // 1. New student first contact
    mockSMS.simulateIncomingSMS(testPhone, 'Hello');
    await simulateHandleIncomingSMS(testPhone, 'Hello');
    
    // 2. Student provides name
    await new Promise(resolve => setTimeout(resolve, 1000));
    mockSMS.simulateIncomingSMS(testPhone, 'Alice');
    await simulateHandleIncomingSMS(testPhone, 'Alice');
    
    // 3. Student answers math question
    await new Promise(resolve => setTimeout(resolve, 1000));
    mockSMS.simulateIncomingSMS(testPhone, '7');
    await simulateHandleIncomingSMS(testPhone, '7');
    
    // 4. Student asks for help
    await new Promise(resolve => setTimeout(resolve, 1000));
    mockSMS.simulateIncomingSMS(testPhone, 'help');
    await simulateHandleIncomingSMS(testPhone, 'help');
    
    // 5. Student asks for hint
    await new Promise(resolve => setTimeout(resolve, 1000));
    mockSMS.simulateIncomingSMS(testPhone, 'hint');
    await simulateHandleIncomingSMS(testPhone, 'hint');
    
    // 6. Student answers question
    await new Promise(resolve => setTimeout(resolve, 1000));
    mockSMS.simulateIncomingSMS(testPhone, '12');
    await simulateHandleIncomingSMS(testPhone, '12');
    
    // 7. Student checks progress
    await new Promise(resolve => setTimeout(resolve, 1000));
    mockSMS.simulateIncomingSMS(testPhone, 'progress');
    await simulateHandleIncomingSMS(testPhone, 'progress');
    
    // 8. Student skips question
    await new Promise(resolve => setTimeout(resolve, 1000));
    mockSMS.simulateIncomingSMS(testPhone, 'skip');
    await simulateHandleIncomingSMS(testPhone, 'skip');
    
    // 9. Student continues with more answers
    await new Promise(resolve => setTimeout(resolve, 1000));
    mockSMS.simulateIncomingSMS(testPhone, '15');
    await simulateHandleIncomingSMS(testPhone, '15');
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    mockSMS.simulateIncomingSMS(testPhone, '8');
    await simulateHandleIncomingSMS(testPhone, '8');
    
    // Show final student progress
    const finalStudent = await Student.findOne({ phone: testPhone });
    if (finalStudent) {
      console.log('\n👤 FINAL STUDENT STATS:');
      console.log('=' .repeat(30));
      console.log(`Name: ${finalStudent.name}`);
      console.log(`Phone: ${finalStudent.phone}`);
      console.log(`Level: ${finalStudent.level}`);
      console.log(`Total Attempted: ${finalStudent.totalAttempted}`);
      console.log(`Total Correct: ${finalStudent.totalCorrect}`);
      console.log(`Accuracy: ${finalStudent.totalAttempted > 0 ? Math.round((finalStudent.totalCorrect / finalStudent.totalAttempted) * 100) : 0}%`);
      console.log(`Current Question: ${finalStudent.currentQuestion?.question || 'None'}`);
    }
    
    // Show conversation summary
    mockSMS.printConversationSummary();
    
    console.log('\n🎉 DEMO COMPLETE!');
    console.log('\n💡 Key Features Demonstrated:');
    console.log('✅ Two-way SMS conversation');
    console.log('✅ Automatic welcome for new students');
    console.log('✅ Name collection via SMS');
    console.log('✅ Dynamic math question generation');
    console.log('✅ Interactive help system');
    console.log('✅ Hint system');
    console.log('✅ Progress tracking');
    console.log('✅ Skip question feature');
    console.log('✅ Continuous conversation flow');
    console.log('✅ Emoji-rich responses');
    console.log('✅ Encouraging feedback');
    console.log('✅ Student statistics tracking');
    
    console.log('\n🔧 To Use with Real SMS:');
    console.log('1. Get valid Africa\'s Talking API credentials');
    console.log('2. Update your .env file with correct keys');
    console.log('3. Set up webhook URL pointing to your server');
    console.log('4. Students text your shortcode (23604)');
    console.log('5. Your system processes and responds automatically');
    
  } catch (error) {
    console.error('❌ Demo error:', error);
  } finally {
    process.exit(0);
  }
};

// Run the demo
demoTwoWaySMS();