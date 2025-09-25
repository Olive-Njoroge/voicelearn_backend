import AfricasTalking from 'africastalking';
import dotenv from 'dotenv';

dotenv.config();

const africasTalking = AfricasTalking({
  apiKey: process.env.AT_API_KEY,
  username: process.env.AT_USERNAME,
});

const voice = africasTalking.VOICE;

export class VoiceService {
  
  // Make an outbound call to a student
  static async callStudent(phoneNumber, message) {
    try {
      const options = {
        to: phoneNumber,
        from: process.env.AT_PHONE_NUMBER, // Your Africa's Talking phone number
        // Use TTS to convert message to speech
        url: `${process.env.BASE_URL}/api/voice/tts?message=${encodeURIComponent(message)}`
      };

      const result = await voice.call(options);
      console.log("Call initiated:", result);
      return result;
    } catch (error) {
      console.error("Error making call:", error);
      throw error;
    }
  }

  // Generate TTS (Text-to-Speech) XML response
  static generateTTSResponse(message, nextAction = null) {
    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="woman" language="en-US">${message}</Say>`;

    if (nextAction === 'record') {
      xml += `
  <Record 
    timeout="10" 
    finishOnKey="#" 
    maxLength="30" 
    playBeep="true"
    action="${process.env.BASE_URL}/api/voice/process-answer"
  />`;
    } else if (nextAction === 'gather') {
      xml += `
  <Gather 
    timeout="10" 
    finishOnKey="#" 
    numDigits="10"
    action="${process.env.BASE_URL}/api/voice/process-dtmf"
  >
    <Say>Press the answer followed by hash</Say>
  </Gather>`;
    }

    xml += `
</Response>`;

    return xml;
  }

  // Process speech-to-text from student
  static async processStudentSpeech(audioUrl) {
    try {
      // Africa's Talking provides the recorded audio URL
      // You can use their Speech-to-Text API or integrate with Google Speech API
      
      // For now, return placeholder - you'd implement actual STT here
      return {
        text: "Sample transcribed text",
        confidence: 0.95
      };
    } catch (error) {
      console.error("Error processing speech:", error);
      throw error;
    }
  }

  // Convert math answer from speech to structured format
  static parseMathAnswer(spokenText) {
    // Convert spoken numbers to digits
    const numberWords = {
      'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4',
      'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9',
      'ten': '10', 'eleven': '11', 'twelve': '12', 'thirteen': '13',
      'fourteen': '14', 'fifteen': '15', 'sixteen': '16', 'seventeen': '17',
      'eighteen': '18', 'nineteen': '19', 'twenty': '20'
    };

    let processed = spokenText.toLowerCase().trim();
    
    // Replace word numbers with digits
    Object.keys(numberWords).forEach(word => {
      processed = processed.replace(new RegExp(word, 'g'), numberWords[word]);
    });

    // Extract the actual answer (look for numbers)
    const numberMatch = processed.match(/\b\d+\b/);
    return numberMatch ? numberMatch[0] : processed;
  }
}

export default VoiceService;