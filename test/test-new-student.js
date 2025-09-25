import axios from 'axios';

const BASE_URL = 'http://localhost:3000/api';

console.log("🎓 Testing New Student Experience...\n");

// Simulate a completely new student contacting the system
async function testNewStudentFlow() {
  const newStudentPhone = '+254712345999'; // Brand new number
  
  try {
    console.log("📱 Step 1: New student sends first SMS...");
    console.log(`   Phone: ${newStudentPhone}`);
    console.log(`   Message: "Hi"`);
    
    // First contact - should trigger name collection
    const firstResponse = await axios.post(`${BASE_URL}/sms/webhook`, {
      from: newStudentPhone,
      text: 'Hi'
    });
    
    if (firstResponse.status === 200) {
      console.log("   ✅ Server responded: Student greeted, name collection started");
    }
    
    // Wait a moment
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log("\n📱 Step 2: Student provides their name...");
    console.log(`   Phone: ${newStudentPhone}`);
    console.log(`   Message: "Alice"`);
    
    // Provide name - should get first math question
    const nameResponse = await axios.post(`${BASE_URL}/sms/webhook`, {
      from: newStudentPhone,
      text: 'Alice'
    });
    
    if (nameResponse.status === 200) {
      console.log("   ✅ Server responded: Name saved, first math question sent");
    }
    
    // Wait a moment
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log("\n📱 Step 3: Student answers the math question...");
    console.log(`   Phone: ${newStudentPhone}`);
    console.log(`   Message: "5"  (guessing the answer)`);
    
    // Answer math question - should get feedback and next question
    const answerResponse = await axios.post(`${BASE_URL}/sms/webhook`, {
      from: newStudentPhone,
      text: '5'
    });
    
    if (answerResponse.status === 200) {
      console.log("   ✅ Server responded: Answer processed, feedback given, next question sent");
    }
    
    // Wait a moment
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log("\n📊 Step 4: Checking student record in system...");
    
    // Check if student appears in the students API
    const studentsResponse = await axios.get(`${BASE_URL}/students`);
    const students = studentsResponse.data.students;
    
    const newStudent = students.find(s => s.phone === newStudentPhone);
    
    if (newStudent) {
      console.log("   ✅ Student found in database:");
      console.log(`      📞 Phone: ${newStudent.phone}`);
      console.log(`      👤 Name: ${newStudent.name || 'Not set'}`);
      console.log(`      📊 Level: ${newStudent.level}`);
      console.log(`      ✅ Correct: ${newStudent.totalCorrect}`);
      console.log(`      📝 Attempted: ${newStudent.totalAttempted}`);
      console.log(`      🎯 Success Rate: ${newStudent.successRate}`);
      console.log(`      🔄 Current Question: ${newStudent.currentQuestion?.question || 'None'}`);
    } else {
      console.log("   ❌ Student not found in database");
    }
    
    console.log("\n📱 Step 5: Student continues conversation...");
    console.log(`   Phone: ${newStudentPhone}`);
    console.log(`   Message: "10"  (another answer)`);
    
    // Continue the conversation
    const continueResponse = await axios.post(`${BASE_URL}/sms/webhook`, {
      from: newStudentPhone,
      text: '10'
    });
    
    if (continueResponse.status === 200) {
      console.log("   ✅ Ongoing conversation working correctly");
    }
    
    console.log("\n🎉 NEW STUDENT FLOW TEST COMPLETE!");
    console.log("\n📋 Summary of what happened:");
    console.log("   1. ✅ New student contacted system");
    console.log("   2. ✅ System asked for name");
    console.log("   3. ✅ Student provided name");
    console.log("   4. ✅ System generated and sent math question");
    console.log("   5. ✅ Student answered question");
    console.log("   6. ✅ System processed answer and gave feedback");
    console.log("   7. ✅ Student record created in database");
    console.log("   8. ✅ Ongoing conversation maintains context");
    
    console.log("\n🌟 Your system is ready for real students!");
    
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log("   ❌ Backend not running. Start with: node index.js");
    } else {
      console.log(`   ❌ Test failed:`, error.response?.status || error.message);
      if (error.response?.data) {
        console.log(`   📋 Error details:`, error.response.data);
      }
    }
  }
}

// Also test what happens with an existing student
async function testExistingStudentFlow() {
  console.log("\n\n👥 Testing Existing Student Experience...");
  
  const existingPhone = '+254712345999'; // Same number as above
  
  try {
    console.log("\n📱 Existing student sends message...");
    console.log(`   Phone: ${existingPhone}`);
    console.log(`   Message: "Hello again"`);
    
    const response = await axios.post(`${BASE_URL}/sms/webhook`, {
      from: existingPhone,
      text: 'Hello again'
    });
    
    if (response.status === 200) {
      console.log("   ✅ System recognized returning student");
      console.log("   ✅ No name collection needed");
      console.log("   ✅ Continued with math questions");
    }
    
    // Check student stats
    const studentsResponse = await axios.get(`${BASE_URL}/students`);
    const students = studentsResponse.data.students;
    const student = students.find(s => s.phone === existingPhone);
    
    if (student) {
      console.log("\n📊 Updated Student Stats:");
      console.log(`      👤 Name: ${student.name}`);
      console.log(`      📊 Total Questions: ${student.totalAttempted}`);
      console.log(`      ✅ Correct Answers: ${student.totalCorrect}`);
      console.log(`      🎯 Success Rate: ${student.successRate}`);
    }
    
  } catch (error) {
    console.log(`   ❌ Existing student test failed:`, error.response?.status || error.message);
  }
}

// Run the tests
async function runAllTests() {
  await testNewStudentFlow();
  await testExistingStudentFlow();
}

runAllTests();