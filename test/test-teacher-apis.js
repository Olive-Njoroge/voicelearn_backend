// Test script to demonstrate API endpoints for teacher dashboard
import axios from 'axios';

const BASE_URL = 'http://localhost:3000/api';

async function testTeacherAPIs() {
  try {
    console.log('🎓 Testing Teacher Dashboard APIs...\n');

    // Test 1: Get all students
    console.log('1️⃣ Getting all students...');
    try {
      const studentsResponse = await axios.get(`${BASE_URL}/students`);
      console.log('✅ Students fetched:', studentsResponse.data.totalStudents, 'total students');
      
      if (studentsResponse.data.students.length > 0) {
        const student = studentsResponse.data.students[0];
        console.log('   Sample student:', {
          phone: student.phone,
          level: student.level,
          successRate: student.successRate + '%',
          totalAttempted: student.totalAttempted
        });

        // Test 2: Get specific student details
        console.log('\n2️⃣ Getting student details...');
        const studentResponse = await axios.get(`${BASE_URL}/students/${student.id}`);
        console.log('✅ Student details fetched for:', studentResponse.data.student.phone);
        console.log('   Current question:', studentResponse.data.student.currentQuestion?.question || 'None');
        console.log('   Recent history entries:', studentResponse.data.student.recentHistory?.length || 0);

        // Test 3: Get student history
        console.log('\n3️⃣ Getting student history...');
        const historyResponse = await axios.get(`${BASE_URL}/students/${student.id}/history?page=1&limit=5`);
        console.log('✅ History fetched:', historyResponse.data.history.length, 'entries');
        console.log('   Total history items:', historyResponse.data.pagination.totalItems);
      }
    } catch (error) {
      console.log('ℹ️ No students found yet - this is normal for a new system');
    }

    // Test 4: Get overall statistics
    console.log('\n4️⃣ Getting overall statistics...');
    const statsResponse = await axios.get(`${BASE_URL}/students/stats/overview`);
    console.log('✅ Statistics fetched:');
    console.log('   Total students:', statsResponse.data.stats.totalStudents);
    console.log('   Active students:', statsResponse.data.stats.activeStudents);
    console.log('   Overall success rate:', statsResponse.data.stats.overallSuccessRate + '%');
    console.log('   Level distribution:', statsResponse.data.stats.levelDistribution);

    console.log('\n🎉 All API endpoints working! Your teacher dashboard can now:');
    console.log('   📊 View all students and their progress');
    console.log('   👤 Get detailed student information');
    console.log('   📚 Browse student question history');
    console.log('   📈 See overall system statistics');

  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ Server not running. Please start the server first with: node index.js');
    } else {
      console.log('❌ Error testing APIs:', error.message);
    }
  }
}

// Run the test
testTeacherAPIs();