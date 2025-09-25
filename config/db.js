import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const options = {
            // Increase timeout
            serverSelectionTimeoutMS: 30000, // 30 seconds
            socketTimeoutMS: 45000, // 45 seconds
            // Keep buffering enabled for better reliability
            bufferCommands: true, // Enable mongoose buffering
            maxPoolSize: 10, // Maintain up to 10 socket connections
            minPoolSize: 1, // Maintain at least 1 socket connection
            maxIdleTimeMS: 30000, // Close connections after 30 seconds of inactivity
            // Retry configuration
            retryWrites: true,
            retryReads: true,
        };

        const conn = await mongoose.connect(process.env.MONGO_URI, options);
        
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        
        // Handle connection events
        mongoose.connection.on('error', (error) => {
            console.error('❌ MongoDB connection error:', error);
        });
        
        mongoose.connection.on('disconnected', () => {
            console.warn('⚠️ MongoDB disconnected');
        });
        
        mongoose.connection.on('reconnected', () => {
            console.log('🔄 MongoDB reconnected');
        });
        
    } catch (error) {
        console.error('❌ MongoDB connection failed:', error.message);
        console.error('🔍 Full error:', error);
        
        // Don't exit in development, allow retry
        if (process.env.NODE_ENV === 'production') {
            process.exit(1);
        } else {
            console.log('🔄 Will retry connection on next request...');
        }
    }
};

export default connectDB;