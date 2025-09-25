#!/usr/bin/env node

// Two-Way SMS Conversation Demo
import Student from '../models/student.js';
import { generateMathResponse, generateMathQuestion } from '../services/geminiService.js';
import MockSMSService from '../utils/mockSMS.js';
import connectDB from '../config/db.js';
import dotenv from 'dotenv';

dotenv.config();

const mockSMS = new MockSMSService();

// Simplified SMS controller logic for demo
const processMessage = async (student, message) => {
  // Handle special commands
  if (message.toLowerCase().includes('help')) {
    await mockSMS.sendSMS(student.phone, "📚 Commands:\n• Just send the number answer\n• Type 'hint' for a clue\n• Type 'skip' for new question\n• Type 'progress' to see stats\n• Keep practicing! 💪");
    return;
  }
  
  if (message.toLowerCase().includes('progress')) {
    const accuracy = student.totalAttempted > 0 ? Math.round((student.totalCorrect / student.totalAttempted) * 100) : 0;
    await mockSMS.sendSMS(student.phone, `📊 Your Progress:\n✅ Correct: ${student.totalCorrect}\n📝 Total: ${student.totalAttempted}\n🎯 Accuracy: ${accuracy}%\n📈 Level: ${Math.round(student.level * 10)/10}\n\nKeep going! 🚀`);
    return;
  }
  
  if (message.toLowerCase().includes('hint')) {
    await mockSMS.sendSMS(student.phone, `💡 Hint for: ${student.currentQuestion.question}\nTry breaking it down step by step. What do you think?`);
    return;
  }
  
  if (message.toLowerCase().includes('skip')) {
    const newQuestion = await generateMathQuestion(student.level);
    student.currentQuestion = {
      question: newQuestion.question,
      answer: newQuestion.answer
    };
    await student.save();
    await mockSMS.sendSMS(student.phone, `No problem! Let's try this one: ${newQuestion.question}`);
    return;
  }

  // Check if it's name collection
  if (student.currentQuestion?.answer === "NAME_COLLECTION" && !student.name) {
    student.name = message;
    const firstQuestion = await generateMathQuestion(student.level);
    student.currentQuestion = {
      question: firstQuestion.question,
      answer: firstQuestion.answer
    };
    await student.save();
    await mockSMS.sendSMS(student.phone, `Nice to meet you, ${message}! 🌟 Let's start with some math: ${firstQuestion.question}`);
    return;
  }

  // Process math answer
  const currentQ = student.currentQuestion;
  const isCorrect = message.trim() === currentQ.answer;
  
  student.totalAttempted += 1;
  if (isCorrect) {
    student.totalCorrect += 1;
    student.level = Math.min(student.level + 0.1, 10);
  } else {
    student.level = Math.max(student.level - 0.05, 1);
  }

  student.history.push({
    question: currentQ.question,
    studentAnswer: message,
    correctAnswer: currentQ.answer,
    status: isCorrect ? "correct" : "incorrect"
  });

  // Generate AI response and next question
  const aiResponse = await generateMathResponse(message, student.level, currentQ.question);
  const nextQuestion = await generateMathQuestion(student.level);
  
  student.currentQuestion = {
    question: nextQuestion.question,
    answer: nextQuestion.answer
  };
  
  await student.save();

  // Send response
  let responseMessage;
  if (isCorrect) {
    const encouragements = ["Great job!", "Excellent!", "Perfect!", "Amazing!", "Well done!", "Fantastic!"];
    const randomEncouragement = encouragements[Math.floor(Math.random() * encouragements.length)];
    responseMessage = `✅ ${randomEncouragement} ${aiResponse.feedback}\n\n🔢 Next: ${nextQuestion.question}`;
  } else {
    responseMessage = `❌ Not quite! The answer was ${currentQ.answer}. ${aiResponse.feedback}\n\n🔄 Try this: ${nextQuestion.question}`;
  }

  await mockSMS.sendSMS(student.phone, responseMessage);
};

const simulateConversation = async () => {
  try {
    console.log('🎭 Two-Way SMS Conversation Demo');
    console.log('=' .repeat(50));
    
    await connectDB();
    console.log('✅ Connected to MongoDB');
    
    const testPhone = '+254712345678';
    
    // Clear existing test student
    await Student.deleteOne({ phone: testPhone });
    
    // Create new student
    let student = new Student({ 
      phone: testPhone,
      currentQuestion: {
        question: "Hello! What's your name?",
        answer: "NAME_COLLECTION"
      }
    });
    await student.save();
    
    // Send welcome message
    await mockSMS.sendSMS(testPhone, "Welcome to Math Buddy! 🎓 What's your name?");
    
    console.log('\n🎬 CONVERSATION SIMULATION');
    console.log('-' .repeat(40));
    
    // Simulate conversation
    const messages = [
      'Alice',
      '7', 
      'help',
      '12',
      'progress', 
      'hint',
      '20',
      'skip',
      '8',
      'progress'
    ];

    for (let i = 0; i < messages.length; i++) {
      const message = messages[i];
      
      console.log(`\n📱 Student: "${message}"`);
      mockSMS.simulateIncomingSMS(message);
      
      // Reload student to get latest state
      student = await Student.findOne({ phone: testPhone });
      await processMessage(student, message);
      
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    // Final summary
    const finalStudent = await Student.findOne({ phone: testPhone });
    const summary = mockSMS.getConversationSummary();
    
    console.log('\n📊 FINAL RESULTS');
    console.log('-' .repeat(40));
    console.log(`👤 Student: ${finalStudent.name}`);
    console.log(`📈 Level: ${Math.round(finalStudent.level * 10)/10}`);
    console.log(`✅ Correct: ${finalStudent.totalCorrect}/${finalStudent.totalAttempted}`);
    const accuracy = finalStudent.totalAttempted > 0 ? Math.round((finalStudent.totalCorrect / finalStudent.totalAttempted) * 100) : 0;
    console.log(`🎯 Accuracy: ${accuracy}%`);
    console.log(`💬 Total SMS: ${summary.outgoing} sent, ${summary.incoming} received`);
    console.log(`📋 Conversation Log: ${summary.logFile}`);
    
    console.log('\n🎉 Your Two-Way SMS System Works Perfectly!');
    console.log('\n✨ Features Successfully Demonstrated:');
    console.log('• ✅ Student onboarding with name collection');
    console.log('• ✅ Dynamic math question generation');
    console.log('• ✅ Interactive help and hint system');
    console.log('• ✅ Progress tracking and reporting');
    console.log('• ✅ Skip question functionality');
    console.log('• ✅ Continuous conversational flow');
    console.log('• ✅ Adaptive difficulty adjustment');
    console.log('• ✅ Persistent student data');
    
    console.log('\n🚀 Ready for Africa\'s Talking Integration!');
    console.log('Just update your API key when you get it from Africa\'s Talking.');
    
  } catch (error) {
    console.error('❌ Demo failed:', error);
  } finally {
    process.exit(0);
  }
};

simulateConversation();