export const validatePhoneNumber = (phoneNumber) => {
  if (!phoneNumber) {
    throw new Error("Phone number is required");
  }
  
  // Remove any non-digit characters except +
  let cleaned = phoneNumber.replace(/[^\d+]/g, '');
  
  // Ensure it starts with + for international format
  if (!cleaned.startsWith('+')) {
    // Assume Kenya format if no country code
    if (cleaned.startsWith('0')) {
      cleaned = '+254' + cleaned.substring(1);
    } else if (cleaned.startsWith('7') || cleaned.startsWith('1')) {
      cleaned = '+254' + cleaned;
    } else {
      cleaned = '+' + cleaned;
    }
  }
  
  return cleaned;
};

export const sanitizeInput = (input) => {
  if (!input || typeof input !== 'string') {
    return '';
  }
  
  // Remove extra whitespace and convert to lowercase for math answers
  return input.trim().toLowerCase();
};

export const isValidMathAnswer = (answer) => {
  // Check if answer is a number or simple fraction
  const numberRegex = /^-?\d+(\.\d+)?$|^-?\d+\/\d+$/;
  return numberRegex.test(answer.trim());
};

export const validateEnvironmentVariables = () => {
  const required = [
    'MONGO_URI',
    'GEMINI_API_KEY',
    'AT_API_KEY',
    'AT_USERNAME'
  ];
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
};