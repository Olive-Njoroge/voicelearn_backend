import { sendSMS } from '../utils/africasTalking.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function testSMS() {
  console.log('📱 Testing SMS functionality...\n');
  
  const testPhoneNumber = '+254712345678'; // Replace with your phone number for testing
  const testMessage = 'Hello! This is a test message from Math Buddy 🤖📚';
  
  try {
    console.log(`Sending SMS to: ${testPhoneNumber}`);
    console.log(`Message: ${testMessage}\n`);
    
    const result = await sendSMS(testPhoneNumber, testMessage);
    console.log('✅ SMS sent successfully!');
    console.log('Response:', result);
    
  } catch (error) {
    console.error('❌ SMS failed:', error.message);
    
    if (error.message.includes('sandbox')) {
      console.log('\n💡 Note: You are using sandbox credentials.');
      console.log('In sandbox mode, SMS will not actually be sent to real phone numbers.');
      console.log('You need to add your phone number to the sandbox or use production credentials.');
    }
  }
}

// Test with a sample webhook payload (simulating incoming SMS)
async function testWebhookSimulation() {
  console.log('\n📥 Testing Webhook Simulation...\n');
  
  const samplePayload = {
    from: '+254712345678',
    text: '5',
    to: '20880',
    id: '12345',
    date: new Date().toISOString()
  };
  
  console.log('Simulated incoming SMS:');
  console.log(`From: ${samplePayload.from}`);
  console.log(`Message: "${samplePayload.text}"`);
  console.log(`To: ${samplePayload.to}`);
  
  // You can make a POST request to your webhook here
  console.log('\n💡 To test the full SMS flow:');
  console.log('1. Make sure your server is running (npm run dev)');
  console.log('2. Use a tool like Postman or curl to send a POST request to:');
  console.log('   http://localhost:3000/api/sms/webhook');
  console.log('3. Include the following JSON body:');
  console.log(JSON.stringify(samplePayload, null, 2));
}

// Run both tests
async function runTests() {
  await testSMS();
  await testWebhookSimulation();
}

runTests().catch(console.error);