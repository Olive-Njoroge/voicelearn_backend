// Mock SMS service for testing two-way conversations
import fs from 'fs';
import path from 'path';

class MockSMSService {
  constructor() {
    this.conversationLog = [];
    this.logFile = path.join(process.cwd(), 'test', 'mock-sms-log.txt');
    this.initLog();
  }

  initLog() {
    const header = `
=== MOCK SMS CONVERSATION LOG ===
Started: ${new Date().toLocaleString()}
Phone: +254712345678
===================================

`;
    fs.writeFileSync(this.logFile, header);
    console.log('📝 Mock SMS log initialized:', this.logFile);
  }

  async sendSMS(phoneNumber, message) {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = `[${timestamp}] SMS TO ${phoneNumber}: ${message}\n`;
    
    // Log to console
    console.log(`📤 SMS SENT: ${message}`);
    
    // Log to file
    fs.appendFileSync(this.logFile, logEntry);
    
    this.conversationLog.push({
      direction: 'outgoing',
      message,
      timestamp: new Date()
    });

    return {
      status: 'success',
      message: 'Mock SMS sent successfully'
    };
  }

  simulateIncomingSMS(message) {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = `[${timestamp}] SMS FROM +254712345678: ${message}\n`;
    
    console.log(`📥 SMS RECEIVED: ${message}`);
    fs.appendFileSync(this.logFile, logEntry);
    
    this.conversationLog.push({
      direction: 'incoming',
      message,
      timestamp: new Date()
    });
  }

  getConversationSummary() {
    return {
      totalMessages: this.conversationLog.length,
      outgoing: this.conversationLog.filter(m => m.direction === 'outgoing').length,
      incoming: this.conversationLog.filter(m => m.direction === 'incoming').length,
      logFile: this.logFile
    };
  }
}

export default MockSMSService;