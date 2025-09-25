import axios from 'axios';

async function testWebhook() {
  console.log('🌐 Testing Webhook HTTP Endpoint...\n');
  
  const baseUrl = 'http://localhost:3000';
  const endpoint = '/api/sms/webhook';
  
  const testMessages = [
    { from: '+254712345678', text: '5', description: 'Correct answer to 2+3' },
    { from: '+254712345678', text: '10', description: 'Wrong answer' },
    { from: '+254712345678', text: '11', description: 'Correct answer to 7+4' },
    { from: '+254712345679', text: '2', description: 'New student first message' }
  ];
  
  for (let i = 0; i < testMessages.length; i++) {
    const test = testMessages[i];
    console.log(`\n--- Test ${i + 1}: ${test.description} ---`);
    
    const payload = {
      from: test.from,
      text: test.text,
      to: '20880',
      id: `test_${Date.now()}_${i}`,
      date: new Date().toISOString()
    };
    
    console.log(`📱 Sending: "${test.text}" from ${test.from}`);
    
    try {
      const response = await axios.post(`${baseUrl}${endpoint}`, payload, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });
      
      console.log(`✅ Status: ${response.status} ${response.statusText}`);
      console.log(`📄 Response: ${response.data || 'OK'}`);
      
    } catch (error) {
      if (error.code === 'ECONNREFUSED') {
        console.log('❌ Server is not running!');
        console.log('💡 Start the server with: npm run dev');
        break;
      } else {
        console.log(`❌ Error: ${error.response?.status || error.message}`);
        if (error.response?.data) {
          console.log(`📄 Error details: ${JSON.stringify(error.response.data)}`);
        }
      }
    }
    
    // Wait between requests
    if (i < testMessages.length - 1) {
      console.log('⏳ Waiting 2 seconds...');
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  
  console.log('\n🎯 Test complete!');
  console.log('\n💡 Tips:');
  console.log('- Check your MongoDB to see student records');
  console.log('- Look at server console for detailed logs');
  console.log('- Open the SMS simulator: test/sms-simulator.html');
}

testWebhook().catch(console.error);