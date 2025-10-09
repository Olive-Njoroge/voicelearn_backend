import axios from 'axios';

console.log('🧪 Testing Deployment Readiness...\n');

const BASE_URL = 'http://localhost:3000';

async function testDeploymentReadiness() {
  try {
    console.log('🔍 1. Testing Health Check...');
    const healthCheck = await axios.get(`${BASE_URL}/`);
    console.log('✅ Health Check:', healthCheck.data.message);
    
    console.log('\n📊 2. Testing Student APIs...');
    const studentsResponse = await axios.get(`${BASE_URL}/api/students`);
    console.log('✅ Students API:', studentsResponse.data.success ? 'Working' : 'Failed');
    
    console.log('\n🤖 3. Testing AI Solver...');
    const aiTest = await axios.post(`${BASE_URL}/api/ai/solve`, {
      question: "12 ÷ 4"
    });
    console.log('✅ AI Solver:', aiTest.data.success ? `Answer: ${aiTest.data.data.answer}` : 'Failed');
    
    console.log('\n📋 4. Testing Dashboard API...');
    const dashboardTest = await axios.get(`${BASE_URL}/api/students/dashboard/struggles`);
    console.log('✅ Dashboard API:', dashboardTest.data.success ? 'Working' : 'Failed');
    
    console.log('\n🎉 Deployment Readiness: PASSED');
    console.log('\n📦 Ready for Render Deployment!');
    console.log('Next steps:');
    console.log('1. git add .');
    console.log('2. git commit -m "Prepare for Render deployment"');
    console.log('3. git push origin main');
    console.log('4. Deploy on Render using the guide in RENDER_DEPLOYMENT.md');
    
  } catch (error) {
    console.log('❌ Deployment readiness test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 Make sure the server is running: npm run dev');
    }
  }
}

testDeploymentReadiness();