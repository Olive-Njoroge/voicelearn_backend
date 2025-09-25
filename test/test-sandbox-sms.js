#!/usr/bin/env node

// Test SMS functionality with Africa's Talking Sandbox
import { sendSMS } from '../utils/africasTalking.js';
import Student from '../models/student.js';
import connectDB from '../config/db.js';
import dotenv from 'dotenv';

dotenv.config();

const testSandboxSMS = async () => {
  try {
    console.log('🧪 Testing Africa\'s Talking Sandbox SMS');
    console.log('Shortcode: 23604 (Your sandbox number)');
    console.log('=' .repeat(50));
    
    // Connect to database
    await connectDB();
    console.log('✅ Connected to MongoDB');
    
    // Test phone number (sandbox accepts any number starting with +254)
    const testPhone = '+254712345678';
    
    console.log(`\n📱 Testing SMS from shortcode 23604 to: ${testPhone}`);
    
    // Test 1: Send welcome message
    console.log('\n1️⃣ Sending welcome message...');
    const result1 = await sendSMS(testPhone, '🎓 Welcome to Math Buddy! Your SMS is working with shortcode 23604! What\'s your name?');
    console.log('Result:', result1);
    
    // Test 2: Create student in database
    console.log('\n2️⃣ Creating test student...');
    let student = await Student.findOne({ phone: testPhone });
    
    if (!student) {
      student = new Student({
        phone: testPhone,
        name: 'Test Student',
        currentQuestion: {
          question: '5 + 3 = ?',
          answer: '8'
        }
      });
      await student.save();
      console.log('✅ Student created:', student.name);
    } else {
      console.log('✅ Student exists:', student.name);
    }
    
    // Test 3: Send math question
    console.log('\n3️⃣ Sending math question...');
    const result2 = await sendSMS(testPhone, `Hi ${student.name}! 📊 Let's solve: ${student.currentQuestion.question}`);
    console.log('Result:', result2);
    
    // Test 4: Send progress update
    console.log('\n4️⃣ Sending progress update...');
    const accuracy = student.totalAttempted > 0 ? Math.round((student.totalCorrect / student.totalAttempted) * 100) : 0;
    const progressMsg = `📊 Your Progress:\n✅ Correct: ${student.totalCorrect}\n📝 Total: ${student.totalAttempted}\n🎯 Accuracy: ${accuracy}%\n📈 Level: ${Math.round(student.level * 10)/10}`;
    const result3 = await sendSMS(testPhone, progressMsg);
    console.log('Result:', result3);
    
    console.log('\n🎉 Sandbox SMS Test Complete!');
    console.log('\n💡 If all tests passed, your SMS system is ready for Africa\'s Talking!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    process.exit(0);
  }
};

testSandboxSMS();