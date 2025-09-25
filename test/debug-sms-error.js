// Quick debug test to identify the exact error causing "Sorry, something went wrong"
import { handleIncomingSMS } from '../controllers/smsController.js';

// Mock Express request and response objects
const mockReq = {
  body: {
    from: '+254712345678',
    text: 'Hello',
    to: '23604'
  },
  method: 'POST',
  url: '/api/sms/webhook',
  headers: {
    'content-type': 'application/x-www-form-urlencoded'
  }
};

const mockRes = {
  status: (code) => ({
    json: (data) => console.log('Response JSON:', data),
    send: (data) => console.log('Response Send:', data)
  }),
  json: (data) => console.log('Direct JSON:', data),
  send: (data) => console.log('Direct Send:', data)
};

console.log('🧪 Testing handleIncomingSMS directly...\n');

try {
  await handleIncomingSMS(mockReq, mockRes);
} catch (error) {
  console.error('❌ Direct test failed:', error);
}