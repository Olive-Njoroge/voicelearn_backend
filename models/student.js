import mongoose from "mongoose";

const historySchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  studentAnswer: {
    type: String,
    required: true
  },
  correctAnswer: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ["correct", "incorrect"],
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  answer: {
    type: String,
    required: true
  }
});

const studentSchema = new mongoose.Schema({
  phone: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  name: {
    type: String,
    default: null,
    trim: true
  },
  currentQuestion: {
    type: questionSchema,
    default: null
  },
  history: [historySchema],
  level: {
    type: Number,
    default: 1
  },
  totalCorrect: {
    type: Number,
    default: 0
  },
  totalAttempted: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastActive: {
    type: Date,
    default: Date.now
  },
  sessions: [{
    sessionId: String,
    channel: {
      type: String,
      enum: ['sms', 'voice'],
      default: 'sms'
    },
    startTime: {
      type: Date,
      default: Date.now
    },
    endTime: Date,
    duration: Number // in seconds
  }]
});

// Update lastActive on save
studentSchema.pre('save', function(next) {
  this.lastActive = new Date();
  next();
});

export default mongoose.model("Student", studentSchema);