import axios from 'axios';

const BASE_URL = 'http://localhost:3000/api';

console.log('🧪 Testing Enhanced Teacher Dashboard API...\n');

async function testDashboardAPI() {
  try {
    console.log('📊 Testing Dashboard Struggles Endpoint...');
    
    const response = await axios.get(`${BASE_URL}/students/dashboard/struggles?limit=10`);
    
    if (response.data.success) {
      const dashboard = response.data.dashboard;
      
      console.log('✅ Dashboard API Response:');
      console.log(`📈 Summary Stats:`);
      console.log(`   - Total Students: ${dashboard.summary.totalStudents}`);
      console.log(`   - Active Students: ${dashboard.summary.activeStudents}`);
      console.log(`   - Struggling Students: ${dashboard.summary.strugglingStudents}`);
      console.log(`   - Recent Wrong Answers: ${dashboard.summary.totalWrongAnswers}`);
      
      console.log(`\n❌ Struggling Questions (${dashboard.strugglingQuestions.length}):`);
      dashboard.strugglingQuestions.slice(0, 3).forEach((q, index) => {
        console.log(`   ${index + 1}. "${q.question}"`);
        console.log(`      ✅ Correct: ${q.correctAnswer}`);
        console.log(`      👥 ${q.studentCount} students struggled (${q.totalAttempts} attempts)`);
        if (q.commonWrongAnswers.length > 0) {
          console.log(`      🔴 Common wrong: "${q.commonWrongAnswers[0].answer}" (${q.commonWrongAnswers[0].count}x)`);
        }
      });
      
      console.log(`\n📝 Recent Wrong Answers (${dashboard.recentWrongAnswers.length}):`);
      dashboard.recentWrongAnswers.slice(0, 3).forEach((wa, index) => {
        console.log(`   ${index + 1}. ${wa.studentName}: "${wa.question}"`);
        console.log(`      ❌ Said: "${wa.studentAnswer}" | ✅ Correct: "${wa.correctAnswer}"`);
        console.log(`      📅 ${new Date(wa.timestamp).toLocaleString()}`);
      });
      
      console.log(`\n👥 Student Performance (${dashboard.studentPerformance.length}):`);
      dashboard.studentPerformance.slice(0, 5).forEach((student, index) => {
        const status = student.successRate < 60 ? '🔴 Struggling' : 
                      student.successRate < 80 ? '🟡 Improving' : '🟢 Doing Well';
        console.log(`   ${index + 1}. ${student.name} (${student.phone})`);
        console.log(`      📊 ${student.successRate}% success (${student.totalCorrect}/${student.totalAttempted}) ${status}`);
        console.log(`      📈 Level ${student.level.toFixed(1)} | Recent struggles: ${student.recentStruggle}`);
      });
      
      console.log('\n🎉 Teacher Dashboard API Working Perfectly!');
      console.log('\n✨ New Dashboard Features:');
      console.log('• ✅ Questions students struggle with most');
      console.log('• ✅ Student names and their wrong answers vs correct ones');
      console.log('• ✅ Common wrong answer patterns');
      console.log('• ✅ Student performance ranking by struggles');
      console.log('• ✅ Real-time struggling student identification');
      console.log('• ✅ Recent activity timeline');
      
      console.log('\n📡 Dashboard Available At:');
      console.log('• http://localhost:3000/dashboard - Enhanced Teacher Dashboard');
      console.log('• GET /api/students/dashboard/struggles - API Data');
      
    } else {
      console.log('❌ API Error:', response.data.error);
    }
    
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

testDashboardAPI();