// Production configuration and environment check
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

console.log('🔧 VoiceLearn Production Configuration Check\n');

const requiredEnvVars = [
  'GEMINI_API_KEY',
  'MONGO_URI', 
  'AT_API_KEY',
  'AT_USERNAME',
  'AT_SHORTCODE'
];

const optionalEnvVars = [
  'PORT',
  'NODE_ENV',
  'BASE_URL',
  'WEBHOOK_URL'
];

console.log('✅ Required Environment Variables:');
let allRequired = true;

requiredEnvVars.forEach(varName => {
  const value = process.env[varName];
  if (value) {
    console.log(`   ✅ ${varName}: ${value.substring(0, 20)}...`);
  } else {
    console.log(`   ❌ ${varName}: MISSING`);
    allRequired = false;
  }
});

console.log('\n📋 Optional Environment Variables:');
optionalEnvVars.forEach(varName => {
  const value = process.env[varName];
  if (value) {
    console.log(`   ✅ ${varName}: ${value}`);
  } else {
    console.log(`   ⚠️  ${varName}: Not set (will use default)`);
  }
});

console.log('\n🔍 Configuration Analysis:');
console.log(`   Node Environment: ${process.env.NODE_ENV || 'development'}`);
console.log(`   Port: ${process.env.PORT || '3000'}`);
console.log(`   MongoDB: ${process.env.MONGO_URI ? 'Configured' : 'Missing'}`);
console.log(`   Gemini AI: ${process.env.GEMINI_API_KEY ? 'Configured' : 'Missing'}`);
console.log(`   Africa's Talking: ${process.env.AT_API_KEY ? 'Configured' : 'Missing'}`);

if (allRequired) {
  console.log('\n🎉 Production Configuration: READY FOR DEPLOYMENT!');
  console.log('\n📝 Render Environment Variables to Set:');
  requiredEnvVars.concat(optionalEnvVars).forEach(varName => {
    const value = process.env[varName];
    if (value) {
      console.log(`${varName}=${value}`);
    }
  });
} else {
  console.log('\n❌ Production Configuration: INCOMPLETE');
  console.log('Please set all required environment variables before deployment.');
}

console.log('\n🚀 Deployment URLs:');
console.log('   Production API: https://your-app-name.onrender.com/api');
console.log('   Teacher Dashboard: https://your-app-name.onrender.com/dashboard');
console.log('   AI Solver: https://your-app-name.onrender.com/test/ai-solver-dashboard.html');

export default {
  isProductionReady: allRequired,
  requiredVars: requiredEnvVars,
  optionalVars: optionalEnvVars
};