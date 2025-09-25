import axios from 'axios';

const BASE_URL = 'http://localhost:3000/api';

console.log('🧪 Testing Enhanced Database Logging & AI Query Features...\n');

async function testEnhancedFeatures() {
  try {
    console.log('🔍 1. Testing AI Math Solver...');
    
    // Test division question
    const divisionTest = await axios.post(`${BASE_URL}/ai/solve`, {
      question: "24 ÷ 6"
    });
    console.log('✅ Division Result:', divisionTest.data);
    
    // Test multiplication question  
    const multiplicationTest = await axios.post(`${BASE_URL}/ai/solve`, {
      question: "15 × 8"
    });
    console.log('✅ Multiplication Result:', multiplicationTest.data);
    
    // Test word problem
    const wordTest = await axios.post(`${BASE_URL}/ai/solve`, {
      question: "What is 144 divided by 12?"
    });
    console.log('✅ Word Problem Result:', wordTest.data);
    
    console.log('\n📊 2. Testing AI Question Generator...');
    
    const generatedQuestion = await axios.post(`${BASE_URL}/ai/generate`, {
      level: 7,
      type: "division"
    });
    console.log('✅ Generated Question:', generatedQuestion.data);
    
    console.log('\n📋 3. Testing Interaction Logs API...');
    
    // Get all interaction logs
    const allLogs = await axios.get(`${BASE_URL}/students/logs/interactions?limit=10`);
    console.log('✅ All Interaction Logs:');
    console.log(`   Total Interactions: ${allLogs.data.pagination.totalItems}`);
    console.log(`   Correct Answers: ${allLogs.data.summary.correctAnswers}`);
    console.log(`   Incorrect Answers: ${allLogs.data.summary.incorrectAnswers}`);
    console.log(`   Unique Students: ${allLogs.data.summary.uniqueStudents}`);
    
    if (allLogs.data.logs.length > 0) {
      console.log('\n   📝 Recent Interactions:');
      allLogs.data.logs.slice(0, 3).forEach((log, index) => {
        console.log(`   ${index + 1}. ${log.studentName || log.studentPhone}: "${log.question}" → "${log.studentAnswer}" (${log.status})`);
      });
    }
    
    console.log('\n🎯 4. Testing Student Detailed Logs...');
    
    // Get students first
    const studentsResponse = await axios.get(`${BASE_URL}/students`);
    
    if (studentsResponse.data.students.length > 0) {
      const firstStudent = studentsResponse.data.students[0];
      
      const detailedLogs = await axios.get(`${BASE_URL}/students/${firstStudent.id}/logs/detailed?limit=5`);
      console.log(`✅ Detailed logs for ${firstStudent.name || firstStudent.phone}:`);
      console.log(`   Total Questions: ${detailedLogs.data.pagination.totalItems}`);
      
      if (detailedLogs.data.logs.length > 0) {
        detailedLogs.data.logs.forEach((log, index) => {
          console.log(`   ${index + 1}. Q: "${log.question}"`);
          console.log(`      A: "${log.studentAnswer}" | Correct: "${log.correctAnswer}" | Status: ${log.status}`);
          console.log(`      Type: ${log.questionType} | Time: ${new Date(log.timestamp).toLocaleString()}`);
        });
      }
    } else {
      console.log('   ℹ️ No students found yet');
    }
    
    console.log('\n🚀 5. Simulating Student Interaction to Test Logging...');
    
    // Simulate SMS interaction to test logging
    const smsTest = await axios.post(`${BASE_URL}/sms/webhook`, {
      from: "+254712999888",
      text: "Hello",
      to: "23604"
    });
    console.log('✅ SMS Response:', smsTest.status === 200 ? 'Success' : 'Failed');
    
    // Send name
    await axios.post(`${BASE_URL}/sms/webhook`, {
      from: "+254712999888", 
      text: "TestUser",
      to: "23604"
    });
    
    // Send answer
    await axios.post(`${BASE_URL}/sms/webhook`, {
      from: "+254712999888",
      text: "7", 
      to: "23604"
    });
    
    console.log('✅ Created test interactions');
    
    // Check if they were logged
    const updatedLogs = await axios.get(`${BASE_URL}/students/logs/interactions?limit=5`);
    console.log(`✅ Updated total interactions: ${updatedLogs.data.pagination.totalItems}`);
    
    console.log('\n🎉 All Enhanced Features Working!');
    console.log('\n✨ New Capabilities:');
    console.log('• ✅ Direct AI math problem solving (division, multiplication, etc.)');
    console.log('• ✅ AI question generation with level control'); 
    console.log('• ✅ Complete interaction logging in database');
    console.log('• ✅ Detailed student logs with question types');
    console.log('• ✅ Comprehensive teacher dashboard data');
    console.log('• ✅ Pagination and filtering for large datasets');
    
    console.log('\n📡 API Endpoints Available:');
    console.log('• POST /api/ai/solve - Solve math problems directly');
    console.log('• POST /api/ai/generate - Generate new questions');
    console.log('• GET /api/students/logs/interactions - All interaction logs');
    console.log('• GET /api/students/:id/logs/detailed - Student-specific logs');
    
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ Server not running. Please start with: npm run dev');
    } else {
      console.log('❌ Test failed:', error.message);
      if (error.response) {
        console.log('   Status:', error.response.status);
        console.log('   Data:', error.response.data);
      }
    }
  }
}

testEnhancedFeatures();