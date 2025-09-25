import mongoose from "mongoose";
import Student from "../models/student.js";
import { generateMathQuestion, generateMathResponse } from "../services/geminiService.js";
import dotenv from "dotenv";

dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected!");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};

async function createNewStudentAndTest() {
  await connectDB();
  
  console.log("🎓 Creating New Student and Testing Learning Flow...\n");
  
  try {
    // Step 1: Create a new student (simulating first SMS contact)
    console.log("📱 Step 1: New student 'Sarah' contacts the system via SMS...");
    
    const newStudent = new Student({
      phone: "+254798123456",
      name: "Sarah",
      level: 1,
      sessions: [{
        channel: 'sms',
        startTime: new Date()
      }]
    });
    
    // Generate first question
    const firstQuestion = await generateMathQuestion(newStudent.level);
    newStudent.currentQuestion = {
      question: firstQuestion.question,
      answer: firstQuestion.answer
    };
    
    await newStudent.save();
    console.log(`   ✅ Student created: ${newStudent.name} (${newStudent.phone})`);
    console.log(`   📚 First question: ${firstQuestion.question}`);
    console.log(`   🎯 Expected answer: ${firstQuestion.answer}`);
    
    // Step 2: Student answers the first question correctly
    console.log("\n📱 Step 2: Sarah answers correctly...");
    console.log(`   Sarah's answer: "${firstQuestion.answer}"`);
    
    // Update student progress
    newStudent.totalAttempted += 1;
    newStudent.totalCorrect += 1;
    newStudent.level = Math.min(newStudent.level + 0.2, 10); // Slightly increase difficulty
    
    // Add to history
    newStudent.history.push({
      question: firstQuestion.question,
      studentAnswer: firstQuestion.answer,
      correctAnswer: firstQuestion.answer,
      status: "correct"
    });
    
    // Generate next question
    const secondQuestion = await generateMathQuestion(newStudent.level);
    newStudent.currentQuestion = {
      question: secondQuestion.question,
      answer: secondQuestion.answer
    };
    
    await newStudent.save();
    console.log("   ✅ Answer correct! Level increased.");
    console.log(`   📚 Next question: ${secondQuestion.question}`);
    console.log(`   🎯 Expected answer: ${secondQuestion.answer}`);
    
    // Step 3: Student answers incorrectly
    console.log("\n📱 Step 3: Sarah answers incorrectly...");
    const wrongAnswer = "99"; // Obviously wrong answer
    console.log(`   Sarah's answer: "${wrongAnswer}"`);
    
    newStudent.totalAttempted += 1;
    // Don't increase correct count since it's wrong
    
    // Add to history
    newStudent.history.push({
      question: secondQuestion.question,
      studentAnswer: wrongAnswer,
      correctAnswer: secondQuestion.answer,
      status: "wrong"
    });
    
    // Generate an easier question since they got it wrong
    const easierQuestion = await generateMathQuestion(Math.max(newStudent.level - 0.5, 1));
    newStudent.currentQuestion = {
      question: easierQuestion.question,
      answer: easierQuestion.answer
    };
    
    await newStudent.save();
    console.log("   ❌ Answer incorrect. Giving easier question.");
    console.log(`   📚 Easier question: ${easierQuestion.question}`);
    console.log(`   🎯 Expected answer: ${easierQuestion.answer}`);
    
    // Step 4: Student answers correctly again
    console.log("\n📱 Step 4: Sarah answers the easier question correctly...");
    console.log(`   Sarah's answer: "${easierQuestion.answer}"`);
    
    newStudent.totalAttempted += 1;
    newStudent.totalCorrect += 1;
    newStudent.level = Math.min(newStudent.level + 0.1, 10);
    
    // Add to history
    newStudent.history.push({
      question: easierQuestion.question,
      studentAnswer: easierQuestion.answer,
      correctAnswer: easierQuestion.answer,
      status: "correct"
    });
    
    // Generate final question
    const finalQuestion = await generateMathQuestion(newStudent.level);
    newStudent.currentQuestion = {
      question: finalQuestion.question,
      answer: finalQuestion.answer
    };
    
    await newStudent.save();
    console.log("   ✅ Correct! Building confidence back up.");
    console.log(`   📚 Next question: ${finalQuestion.question}`);
    
    // Step 5: Show final student stats
    const finalStudent = await Student.findById(newStudent._id);
    const successRate = ((finalStudent.totalCorrect / finalStudent.totalAttempted) * 100).toFixed(1);
    
    console.log("\n📊 Final Student Profile:");
    console.log(`   👤 Name: ${finalStudent.name}`);
    console.log(`   📞 Phone: ${finalStudent.phone}`);
    console.log(`   📊 Level: ${finalStudent.level.toFixed(1)}`);
    console.log(`   ✅ Questions Answered Correctly: ${finalStudent.totalCorrect}`);
    console.log(`   📝 Total Questions Attempted: ${finalStudent.totalAttempted}`);
    console.log(`   🎯 Success Rate: ${successRate}%`);
    console.log(`   🔄 Current Question: ${finalStudent.currentQuestion.question}`);
    console.log(`   📅 Created: ${finalStudent.createdAt.toLocaleString()}`);
    
    console.log("\n📚 Question History:");
    finalStudent.history.forEach((h, index) => {
      const status = h.status === 'correct' ? '✅' : '❌';
      console.log(`   ${index + 1}. ${status} Q: ${h.question} | A: ${h.studentAnswer} | Correct: ${h.correctAnswer}`);
    });
    
    console.log("\n🎉 Student Learning Session Complete!");
    console.log("🌟 Sarah is now ready to continue learning via SMS or Voice!");
    
    // Step 6: Show what the teacher would see
    console.log("\n👩‍🏫 Teacher Dashboard View:");
    console.log("   This student would appear in the frontend dashboard with:");
    console.log(`   - Name: ${finalStudent.name}`);
    console.log(`   - Progress: Level ${finalStudent.level.toFixed(1)}`);
    console.log(`   - Recent Activity: ${finalStudent.history.length} questions answered`);
    console.log(`   - Success Rate: ${successRate}%`);
    console.log(`   - Last Active: ${finalStudent.lastActive.toLocaleString()}`);
    
  } catch (error) {
    console.error("❌ Error during student creation and testing:", error);
  } finally {
    mongoose.connection.close();
    console.log("\n🔐 Database connection closed.");
  }
}

createNewStudentAndTest();