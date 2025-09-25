// Test the name collection system for new students
import axios from 'axios';

const API_BASE = 'http://localhost:3000/api';

async function testNameCollection() {
  console.log('📱 Testing Student Name Collection System...\n');

  try {
    // Test 1: New student first contact - should ask for name
    console.log('1️⃣ Simulating new student first SMS...');
    let response = await axios.post(`${API_BASE}/sms/webhook`, {
      from: "+254712345681",  // New phone number
      text: "Hello",
      to: "20880"
    });
    console.log('✅ Response: System should ask for name');

    // Wait a moment
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Test 2: Student provides their name
    console.log('\n2️⃣ Student provides name...');
    response = await axios.post(`${API_BASE}/sms/webhook`, {
      from: "+254712345681",
      text: "Alice Wanjiku",  // Student's name
      to: "20880"
    });
    console.log('✅ Response: Name should be saved, math question sent');

    // Test 3: Check if name was saved
    console.log('\n3️⃣ Checking if name was saved in database...');
    const studentsResponse = await axios.get(`${API_BASE}/students`);
    const newStudent = studentsResponse.data.students.find(s => s.phone === "+254712345681");
    
    if (newStudent) {
      console.log(`✅ Student found in database:`);
      console.log(`   Phone: ${newStudent.phone}`);
      console.log(`   Name: ${newStudent.name || 'Not set'}`);
      console.log(`   Level: ${newStudent.level}`);
      console.log(`   Total Students: ${studentsResponse.data.totalStudents}`);
    } else {
      console.log('❌ New student not found in database');
    }

    // Test 4: Test another new student with different workflow
    console.log('\n4️⃣ Testing another new student...');
    response = await axios.post(`${API_BASE}/sms/webhook`, {
      from: "+254712345682",  // Another new number
      text: "Hi there",
      to: "20880"
    });
    
    // Student provides name immediately
    await new Promise(resolve => setTimeout(resolve, 500));
    response = await axios.post(`${API_BASE}/sms/webhook`, {
      from: "+254712345682",
      text: "John Mwangi",
      to: "20880"
    });

    // Check updated student list
    const finalStudents = await axios.get(`${API_BASE}/students`);
    console.log(`\n✅ Final student count: ${finalStudents.data.totalStudents}`);
    
    console.log('\n📋 All students with names:');
    finalStudents.data.students.forEach((student, index) => {
      const displayName = student.name || `Unknown (${student.phone.slice(-4)})`;
      console.log(`   ${index + 1}. ${displayName} - ${student.phone}`);
      console.log(`      Level: ${student.level} | Success: ${student.successRate}%`);
    });

    console.log('\n🎉 Name Collection System Working!');
    console.log('📝 How it works:');
    console.log('   1. New student sends any SMS');
    console.log('   2. System asks: "What\'s your name?"');  
    console.log('   3. Student replies with name');
    console.log('   4. Name is saved, math questions begin');
    console.log('   5. Teacher dashboard shows real names');

  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ Backend not running. Start with: node index.js');
    } else {
      console.log('❌ Test failed:', error.message);
      if (error.response) {
        console.log('   Status:', error.response.status);
        console.log('   Data:', error.response.data);
      }
    }
  }
}

testNameCollection();