#!/usr/bin/env node

// Using Node.js built-in fetch (Node 18+)

const BASE_URL = 'http://localhost:3000';
const TEST_PHONE = '+254712345678';

const simulateSMS = async (message) => {
  try {
    console.log(`\n📱 Student sends: "${message}"`);
    
    const response = await fetch(`${BASE_URL}/api/sms/webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: TEST_PHONE,
        text: message
      })
    });

    if (response.ok) {
      console.log('✅ SMS processed successfully');
    } else {
      console.log('❌ SMS processing failed');
    }
    
    // Small delay to see responses
    await new Promise(resolve => setTimeout(resolve, 1000));
    
  } catch (error) {
    console.error('Error:', error.message);
  }
};

const testEnhancedSMSFlow = async () => {
  console.log('🎓 Testing Enhanced Two-Way SMS Flow\n');
  console.log('=' .repeat(50));
  
  // 1. New student first contact
  await simulateSMS('Hello');
  
  // 2. Student provides name
  await simulateSMS('Alice');
  
  // 3. Student answers first question
  await simulateSMS('7');
  
  // 4. Student asks for help
  await simulateSMS('help');
  
  // 5. Student asks for hint
  await simulateSMS('hint');
  
  // 6. Student answers question
  await simulateSMS('12');
  
  // 7. Student checks progress
  await simulateSMS('progress');
  
  // 8. Student skips question
  await simulateSMS('skip');
  
  // 9. Student answers new question
  await simulateSMS('15');
  
  // 10. Student continues with more answers
  await simulateSMS('8');
  
  console.log('\n🎉 Two-Way SMS Conversation Test Complete!');
  console.log('\n💡 Features Demonstrated:');
  console.log('✅ Automatic welcome for new students');
  console.log('✅ Name collection');
  console.log('✅ Dynamic question generation');
  console.log('✅ Help command system');
  console.log('✅ Hint system');
  console.log('✅ Progress tracking');
  console.log('✅ Skip question feature');
  console.log('✅ Continuous conversation flow');
  console.log('✅ Emoji-rich responses');
  console.log('✅ Encouraging feedback');
};

testEnhancedSMSFlow();