console.log("🎓 Simple New Student Test...\n");

// Test what happens when a new student contacts the system
console.log("📱 Simulating new student SMS interaction:");
console.log("   Step 1: New student (+254712345888) sends 'Hello'");
console.log("   Expected: System should ask for student's name");
console.log("");
console.log("   Step 2: Student responds with 'John'");
console.log("   Expected: System should save name and send first math question");
console.log("");
console.log("   Step 3: Student answers the math question");
console.log("   Expected: System should process answer and send next question");
console.log("");

console.log("🔧 To manually test this:");
console.log("1. Ensure server is running: node index.js");
console.log("2. Use curl or Postman to POST to http://localhost:3000/api/sms/webhook");
console.log("3. Body: {\"from\":\"+254712345888\", \"text\":\"Hello\"}");
console.log("4. Check if you get 200 OK response");
console.log("5. Check database for new student record");
console.log("");

// Test if server is reachable
import http from 'http';

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/',
  method: 'GET'
};

console.log("🔍 Testing if server is reachable...");

const req = http.request(options, (res) => {
  console.log(`✅ Server is running! Status: ${res.statusCode}`);
  
  res.on('data', (d) => {
    const response = JSON.parse(d.toString());
    console.log(`✅ Server response: ${response.message}`);
  });
});

req.on('error', (e) => {
  console.log(`❌ Server not reachable: ${e.message}`);
  console.log("💡 Start the server with: node index.js");
});

req.end();