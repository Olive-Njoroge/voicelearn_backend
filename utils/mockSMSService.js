// Mock SMS service for testing when Africa's Talking API isn't available
import fs from 'fs';
import path from 'path';

export class MockSMSService {
    constructor(logFile = './test/mock-sms-log.txt') {
        this.logFile = logFile;
        this.initializeLog();
    }

    async initializeLog() {
        try {
            // Ensure test directory exists
            const testDir = path.dirname(this.logFile);
            if (!fs.existsSync(testDir)) {
                fs.mkdirSync(testDir, { recursive: true });
            }
            
            fs.writeFileSync(this.logFile, '📱 Mock SMS Log\n=================\n');
            console.log(`📝 Mock SMS log initialized: ${this.logFile}`);
        } catch (error) {
            console.error('Failed to initialize SMS log:', error);
        }
    }

    async sendSMS(phoneNumber, message) {
        const timestamp = new Date().toISOString();
        const logEntry = `[${timestamp}] TO: ${phoneNumber} | MSG: ${message}\n`;
        
        console.log(`📤 MOCK SMS TO ${phoneNumber}:`);
        console.log(`📝 ${message}`);
        console.log('─'.repeat(50));
        
        try {
            fs.appendFileSync(this.logFile, logEntry);
        } catch (error) {
            console.error('Failed to write to SMS log:', error);
        }
        
        return {
            status: 'success',
            messageId: `mock-${Date.now()}`,
            recipients: [{ phoneNumber, status: 'Success' }]
        };
    }

    // Method to read the SMS log for verification
    readLog() {
        try {
            if (fs.existsSync(this.logFile)) {
                return fs.readFileSync(this.logFile, 'utf8');
            }
            return 'No log file found';
        } catch (error) {
            console.error('Failed to read SMS log:', error);
            return 'Error reading log';
        }
    }

    // Clear the log
    clearLog() {
        this.initializeLog();
    }
}

// Factory function to choose between real and mock SMS
export function createSMSService() {
    const useRealSMS = process.env.USE_REAL_SMS === 'true' && 
                      process.env.AT_API_KEY && 
                      process.env.AT_USERNAME;
    
    if (useRealSMS) {
        console.log('🌐 Using real Africa\'s Talking SMS service');
        // Import the real SMS service
        import('../utils/africasTalking.js').then(module => {
            return module.sendSMS;
        });
    } else {
        console.log('🎭 Using mock SMS service for testing');
        const mockService = new MockSMSService();
        return mockService.sendSMS.bind(mockService);
    }
}

export default MockSMSService;