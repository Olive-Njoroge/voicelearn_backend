#!/bin/bash

echo "🚀 Starting VoiceLearn Backend for Production..."

# Set production environment
export NODE_ENV=production

# Check if all required environment variables are set
if [ -z "$GEMINI_API_KEY" ]; then
    echo "❌ GEMINI_API_KEY is not set"
    exit 1
fi

if [ -z "$MONGO_URI" ]; then
    echo "❌ MONGO_URI is not set"
    exit 1
fi

echo "✅ Environment variables checked"
echo "🔌 Starting server..."

# Start the application
npm start