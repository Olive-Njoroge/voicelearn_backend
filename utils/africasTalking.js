import AfricasTalking from 'africastalking';
import dotenv from 'dotenv';

// Ensure environment variables are loaded
dotenv.config();

// Initialize Africa's Talking (Sandbox mode)
const africasTalking = AfricasTalking({
  apiKey: process.env.AT_API_KEY,
  username: process.env.AT_USERNAME, // 'sandbox' for testing
});

const sms = africasTalking.SMS;

export const sendSMS = async (to, message) => {
  try {
    // Ensure message is not too long (SMS limit is usually 160 characters)
    const truncatedMessage = message.length > 160 ? message.substring(0, 157) + '...' : message;
    
    const options = {
      to: [to],
      message: truncatedMessage,
      from: process.env.AT_SHORTCODE // Use your sandbox shortcode 23604
    };

    const result = await sms.send(options);
    console.log("SMS sent successfully:", result);
    return result;
    
  } catch (error) {
    console.error("Error sending SMS:", error);
    throw error;
  }
};

export const sendBulkSMS = async (recipients, message) => {
  try {
    const options = {
      to: recipients,
      message: message,
      from: process.env.AT_SHORT_CODE || null
    };

    const result = await sms.send(options);
    console.log("Bulk SMS sent successfully:", result);
    return result;
    
  } catch (error) {
    console.error("Error sending bulk SMS:", error);
    throw error;
  }
};