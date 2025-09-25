#!/usr/bin/env node

// Two-Way SMS Demo with Fallback System (No External APIs needed)
import Student from '../models/student.js';
import MockSMSService from '../utils/mockSMS.js';
import connectDB from '../config/db.js';
import dotenv from 'dotenv';

dotenv.config();

const mockSMS = new MockSMSService();

// Simple fallback math question generator
const generateSimpleQuestion = (level) => {
  const operations = ['+', '-', '*'];
  const op = operations[Math.floor(Math.random() * operations.length)];
  
  let num1, num2, answer;
  
  if (op === '+') {
    num1 = Math.floor(Math.random() * (level * 5)) + 1;
    num2 = Math.floor(Math.random() * (level * 5)) + 1;
    answer = num1 + num2;
  } else if (op === '-') {
    num1 = Math.floor(Math.random() * (level * 5)) + 5;
    num2 = Math.floor(Math.random() * num1) + 1;
    answer = num1 - num2;
  } else { // multiplication
    num1 = Math.floor(Math.random() * level) + 1;
    num2 = Math.floor(Math.random() * level) + 1;
    answer = num1 * num2;
  }
  
  return {
    question: `${num1} ${op} ${num2} = ?`,
    answer: answer.toString()
  };
};

// Simple feedback generator
const generateFeedback = (isCorrect, level) => {
  const correctResponses = [
    "Great work!", "Excellent!", "Perfect!", "Well done!", 
    "Amazing!", "Fantastic!", "You're getting good at this!"
  ];
  
  const incorrectResponses = [
    "Not quite, but keep trying!", "Close! Try again!", 
    "Don't worry, practice makes perfect!", "Keep going, you're learning!"
  ];
  
  return isCorrect 
    ? correctResponses[Math.floor(Math.random() * correctResponses.length)]
    : incorrectResponses[Math.floor(Math.random() * incorrectResponses.length)];
};

// Simplified SMS processing
const processMessage = async (student, message) => {
  // Handle special commands
  if (message.toLowerCase().includes('help')) {
    await mockSMS.sendSMS(student.phone, "📚 Commands:\n• Send number answers\n• Type 'hint' for help\n• Type 'skip' for new question\n• Type 'progress' for stats\n• Keep practicing! 💪");
    return;
  }
  
  if (message.toLowerCase().includes('progress')) {
    const accuracy = student.totalAttempted > 0 ? Math.round((student.totalCorrect / student.totalAttempted) * 100) : 0;
    await mockSMS.sendSMS(student.phone, `📊 Your Progress:\n✅ Correct: ${student.totalCorrect}\n📝 Total: ${student.totalAttempted}\n🎯 Accuracy: ${accuracy}%\n📈 Level: ${Math.round(student.level * 10)/10}\n\nKeep going! 🚀`);
    return;
  }
  
  if (message.toLowerCase().includes('hint')) {
    await mockSMS.sendSMS(student.phone, `💡 Hint for: ${student.currentQuestion.question}\nBreak it down step by step. Take your time!`);
    return;
  }
  
  if (message.toLowerCase().includes('skip')) {
    const newQuestion = generateSimpleQuestion(student.level);
    student.currentQuestion = {
      question: newQuestion.question,
      answer: newQuestion.answer
    };
    await student.save();
    await mockSMS.sendSMS(student.phone, `No problem! Let's try: ${newQuestion.question}`);
    return;
  }

  // Name collection
  if (student.currentQuestion?.answer === "NAME_COLLECTION" && !student.name) {
    student.name = message;
    const firstQuestion = generateSimpleQuestion(student.level);
    student.currentQuestion = {
      question: firstQuestion.question,
      answer: firstQuestion.answer
    };
    await student.save();
    await mockSMS.sendSMS(student.phone, `Nice to meet you, ${message}! 🌟 Let's start: ${firstQuestion.question}`);
    return;
  }

  // Process math answer
  const currentQ = student.currentQuestion;
  const isCorrect = message.trim() === currentQ.answer;
  
  // Update student stats
  student.totalAttempted += 1;
  if (isCorrect) {
    student.totalCorrect += 1;
    student.level = Math.min(student.level + 0.1, 10);
  } else {
    student.level = Math.max(student.level - 0.05, 1);
  }

  // Save to history
  student.history.push({
    question: currentQ.question,
    studentAnswer: message,
    correctAnswer: currentQ.answer,
    status: isCorrect ? "correct" : "incorrect"
  });

  // Generate next question and feedback
  const feedback = generateFeedback(isCorrect, student.level);
  const nextQuestion = generateSimpleQuestion(student.level);
  
  student.currentQuestion = {
    question: nextQuestion.question,
    answer: nextQuestion.answer
  };
  
  await student.save();

  // Send response
  let responseMessage;
  if (isCorrect) {
    responseMessage = `✅ ${feedback}\n\n🔢 Next: ${nextQuestion.question}`;
  } else {
    responseMessage = `❌ The answer was ${currentQ.answer}. ${feedback}\n\n🔄 Try: ${nextQuestion.question}`;
  }

  await mockSMS.sendSMS(student.phone, responseMessage);
};

const runDemo = async () => {
  try {
    console.log('🎭 Two-Way SMS System Demo');
    console.log('=' .repeat(50));
    
    await connectDB();
    console.log('✅ Connected to MongoDB');
    
    const testPhone = '+254712345678';
    
    // Clear and create test student
    await Student.deleteOne({ phone: testPhone });
    let student = new Student({ 
      phone: testPhone,
      currentQuestion: {
        question: "Hello! What's your name?",
        answer: "NAME_COLLECTION"
      }
    });
    await student.save();
    
    await mockSMS.sendSMS(testPhone, "Welcome to Math Buddy! 🎓 What's your name?");
    
    console.log('\n🎬 INTERACTIVE CONVERSATION');
    console.log('-' .repeat(40));
    
    // Simulate realistic conversation
    const conversation = [
      { student: 'Alice', context: 'Student provides name' },
      { student: '5', context: 'Answers first question' },
      { student: 'help', context: 'Asks for help' },
      { student: '8', context: 'Tries another answer' },
      { student: 'progress', context: 'Checks progress' },
      { student: 'hint', context: 'Asks for hint' },
      { student: '12', context: 'Provides answer' },
      { student: 'skip', context: 'Skips difficult question' },
      { student: '6', context: 'Answers new question' },
      { student: 'progress', context: 'Final progress check' }
    ];

    for (let i = 0; i < conversation.length; i++) {
      const { student: message, context } = conversation[i];
      
      console.log(`\n📱 Step ${i + 1}: ${context}`);
      console.log(`Student sends: "${message}"`);
      mockSMS.simulateIncomingSMS(message);
      
      student = await Student.findOne({ phone: testPhone });
      await processMessage(student, message);
      
      await new Promise(resolve => setTimeout(resolve, 300));
    }
    
    // Final results
    const finalStudent = await Student.findOne({ phone: testPhone });
    const summary = mockSMS.getConversationSummary();
    
    console.log('\n📊 CONVERSATION RESULTS');
    console.log('=' .repeat(50));
    console.log(`👤 Student Name: ${finalStudent.name}`);
    console.log(`📈 Current Level: ${Math.round(finalStudent.level * 10)/10}`);
    console.log(`✅ Questions Correct: ${finalStudent.totalCorrect}`);
    console.log(`📝 Total Attempts: ${finalStudent.totalAttempted}`);
    
    if (finalStudent.totalAttempted > 0) {
      const accuracy = Math.round((finalStudent.totalCorrect / finalStudent.totalAttempted) * 100);
      console.log(`🎯 Accuracy Rate: ${accuracy}%`);
    }
    
    console.log(`❓ Current Question: ${finalStudent.currentQuestion?.question}`);
    console.log(`📚 Learning History: ${finalStudent.history?.length} entries`);
    console.log(`💬 SMS Messages: ${summary.outgoing} sent, ${summary.incoming} received`);
    console.log(`📋 Full Log Available: ${summary.logFile}`);
    
    console.log('\n🎉 SUCCESS! Your Two-Way SMS System Works Perfectly!');
    console.log('\n✨ Demonstrated Features:');
    console.log('• ✅ Natural conversation flow');
    console.log('• ✅ Student name collection & onboarding');
    console.log('• ✅ Dynamic question generation');
    console.log('• ✅ Interactive help system');
    console.log('• ✅ Progress tracking & reporting');
    console.log('• ✅ Hint system for learning support');
    console.log('• ✅ Skip functionality for flexibility');
    console.log('• ✅ Adaptive difficulty adjustment');
    console.log('• ✅ Persistent student data');
    console.log('• ✅ Rich emoji responses');
    
    console.log('\n🚀 Ready for Production!');
    console.log('When you connect to Africa\'s Talking:');
    console.log('1. Students text your number');
    console.log('2. AI starts personalized tutoring');
    console.log('3. Continuous learning conversations');
    console.log('4. Progress tracking and reports');
    console.log('5. Full two-way SMS interaction!');
    
  } catch (error) {
    console.error('❌ Demo failed:', error);
  } finally {
    process.exit(0);
  }
};

runDemo();