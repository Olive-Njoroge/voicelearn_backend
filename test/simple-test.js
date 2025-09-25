import axios from 'axios';

const testServer = async () => {
  try {
    console.log("Testing if server is running...");
    
    // Test basic health
    const response = await axios.get('http://localhost:3000/api/students');
    console.log("✅ Server is running! Response:", response.status);
    
    // Test SMS endpoint
    const smsData = {
      from: "+1234567890",
      text: "Hello"
    };
    
    const smsResponse = await axios.post('http://localhost:3000/webhook/sms', smsData);
    console.log("✅ SMS endpoint responded:", smsResponse.status);
    
  } catch (error) {
    console.log("❌ Error:", error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log("Server is not running. Start with: node index.js");
    }
  }
};

testServer();