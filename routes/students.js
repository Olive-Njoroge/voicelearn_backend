import express from "express";
import Student from "../models/student.js";

const router = express.Router();

// Get all students (for teacher dashboard)
router.get("/", async (req, res) => {
  try {
    const students = await Student.find({})
      .select('phone level totalCorrect totalAttempted createdAt lastActive')
      .sort({ lastActive: -1 });
    
    const studentsWithStats = students.map(student => ({
      id: student._id,
      phone: student.phone,
      name: student.name,
      level: student.level,
      totalCorrect: student.totalCorrect,
      totalAttempted: student.totalAttempted,
      successRate: student.totalAttempted > 0 ? 
        ((student.totalCorrect / student.totalAttempted) * 100).toFixed(1) : 0,
      createdAt: student.createdAt,
      lastActive: student.lastActive
    }));

    res.json({
      success: true,
      students: studentsWithStats,
      totalStudents: studentsWithStats.length
    });
  } catch (error) {
    console.error("Error fetching students:", error);
    res.status(500).json({ success: false, error: "Failed to fetch students" });
  }
});

// Get specific student details
router.get("/:id", async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    
    if (!student) {
      return res.status(404).json({ success: false, error: "Student not found" });
    }

    const studentDetails = {
      id: student._id,
      phone: student.phone,
      name: student.name,
      level: student.level,
      totalCorrect: student.totalCorrect,
      totalAttempted: student.totalAttempted,
      successRate: student.totalAttempted > 0 ? 
        ((student.totalCorrect / student.totalAttempted) * 100).toFixed(1) : 0,
      currentQuestion: student.currentQuestion,
      recentHistory: student.history.slice(-10).reverse(), // Last 10 questions
      createdAt: student.createdAt,
      lastActive: student.lastActive
    };

    res.json({ success: true, student: studentDetails });
  } catch (error) {
    console.error("Error fetching student:", error);
    res.status(500).json({ success: false, error: "Failed to fetch student" });
  }
});

// Get student history (with pagination)
router.get("/:id/history", async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const student = await Student.findById(req.params.id);
    
    if (!student) {
      return res.status(404).json({ success: false, error: "Student not found" });
    }

    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    
    const history = student.history
      .slice()
      .reverse()
      .slice(startIndex, endIndex);

    res.json({
      success: true,
      history,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(student.history.length / limit),
        totalItems: student.history.length,
        hasNext: endIndex < student.history.length,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error("Error fetching student history:", error);
    res.status(500).json({ success: false, error: "Failed to fetch history" });
  }
});

// Update student name
router.put("/:id/name", async (req, res) => {
  try {
    const { name } = req.body;
    
    if (!name || name.trim().length === 0) {
      return res.status(400).json({ success: false, error: "Name is required" });
    }
    
    const student = await Student.findByIdAndUpdate(
      req.params.id, 
      { name: name.trim() }, 
      { new: true }
    );
    
    if (!student) {
      return res.status(404).json({ success: false, error: "Student not found" });
    }
    
    res.json({ 
      success: true, 
      message: "Name updated successfully",
      student: {
        id: student._id,
        phone: student.phone,
        name: student.name
      }
    });
  } catch (error) {
    console.error("Error updating student name:", error);
    res.status(500).json({ success: false, error: "Failed to update name" });
  }
});

// Get teacher dashboard data with student struggles
router.get("/dashboard/struggles", async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    
    const students = await Student.find({})
      .select('name phone history level totalCorrect totalAttempted lastActive')
      .sort({ lastActive: -1 });
    
    // Analyze struggling patterns
    let strugglingQuestions = {};
    let recentWrongAnswers = [];
    let studentPerformance = [];
    
    students.forEach(student => {
      const studentName = student.name || `Student ${student.phone.slice(-4)}`;
      const successRate = student.totalAttempted > 0 ? 
        ((student.totalCorrect / student.totalAttempted) * 100).toFixed(1) : 0;
      
      // Add to student performance
      studentPerformance.push({
        id: student._id,
        name: studentName,
        phone: student.phone,
        level: student.level,
        totalCorrect: student.totalCorrect,
        totalAttempted: student.totalAttempted,
        successRate: parseFloat(successRate),
        lastActive: student.lastActive,
        recentStruggle: student.history.length > 0 ? 
          student.history.slice(-3).filter(h => h.status === 'incorrect').length : 0
      });
      
      // Analyze incorrect answers
      student.history.forEach(entry => {
        if (entry.status === 'incorrect') {
          const questionKey = entry.question;
          
          if (!strugglingQuestions[questionKey]) {
            strugglingQuestions[questionKey] = {
              question: entry.question,
              correctAnswer: entry.correctAnswer,
              wrongAnswers: [],
              studentCount: 0,
              totalAttempts: 0
            };
          }
          
          strugglingQuestions[questionKey].wrongAnswers.push({
            studentName: studentName,
            studentAnswer: entry.studentAnswer,
            timestamp: entry.timestamp
          });
          strugglingQuestions[questionKey].totalAttempts++;
          
          // Add to recent wrong answers
          recentWrongAnswers.push({
            studentName: studentName,
            question: entry.question,
            studentAnswer: entry.studentAnswer,
            correctAnswer: entry.correctAnswer,
            timestamp: entry.timestamp,
            studentLevel: student.level
          });
        }
      });
    });
    
    // Process struggling questions
    const strugglingQuestionsArray = Object.values(strugglingQuestions)
      .map(q => ({
        ...q,
        studentCount: [...new Set(q.wrongAnswers.map(w => w.studentName))].length,
        commonWrongAnswers: getCommonWrongAnswers(q.wrongAnswers)
      }))
      .sort((a, b) => b.totalAttempts - a.totalAttempts)
      .slice(0, parseInt(limit));
    
    // Sort recent wrong answers by timestamp
    recentWrongAnswers.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    recentWrongAnswers = recentWrongAnswers.slice(0, parseInt(limit));
    
    // Sort student performance by struggle level and success rate
    studentPerformance.sort((a, b) => {
      if (b.recentStruggle !== a.recentStruggle) {
        return b.recentStruggle - a.recentStruggle;
      }
      return a.successRate - b.successRate;
    });
    
    res.json({
      success: true,
      dashboard: {
        strugglingQuestions: strugglingQuestionsArray,
        recentWrongAnswers: recentWrongAnswers,
        studentPerformance: studentPerformance,
        summary: {
          totalStudents: students.length,
          activeStudents: students.filter(s => 
            s.lastActive >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          ).length,
          strugglingStudents: studentPerformance.filter(s => s.successRate < 60).length,
          totalWrongAnswers: recentWrongAnswers.length
        }
      }
    });
    
  } catch (error) {
    console.error("Error fetching dashboard struggles:", error);
    res.status(500).json({ success: false, error: "Failed to fetch dashboard data" });
  }
});

// Helper function to find common wrong answers
function getCommonWrongAnswers(wrongAnswers) {
  const answerCounts = {};
  wrongAnswers.forEach(w => {
    answerCounts[w.studentAnswer] = (answerCounts[w.studentAnswer] || 0) + 1;
  });
  
  return Object.entries(answerCounts)
    .map(([answer, count]) => ({ answer, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
}

// Get overall statistics
router.get("/stats/overview", async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const activeStudents = await Student.countDocuments({
      lastActive: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Active in last 7 days
    });
    
    const students = await Student.find({});
    
    let totalQuestions = 0;
    let totalCorrect = 0;
    let levelDistribution = { beginner: 0, intermediate: 0, advanced: 0 };
    
    students.forEach(student => {
      totalQuestions += student.totalAttempted;
      totalCorrect += student.totalCorrect;
      
      if (student.level <= 3) levelDistribution.beginner++;
      else if (student.level <= 7) levelDistribution.intermediate++;
      else levelDistribution.advanced++;
    });

    const overallSuccessRate = totalQuestions > 0 ? 
      ((totalCorrect / totalQuestions) * 100).toFixed(1) : 0;

    res.json({
      success: true,
      stats: {
        totalStudents,
        activeStudents,
        totalQuestions,
        totalCorrect,
        overallSuccessRate,
        levelDistribution
      }
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({ success: false, error: "Failed to fetch statistics" });
  }
});

// Get all interaction logs (for teacher dashboard)
router.get("/logs/interactions", async (req, res) => {
  try {
    const { page = 1, limit = 50, studentId, status, fromDate, toDate } = req.query;
    
    // Build query filters
    let matchQuery = {};
    if (studentId) matchQuery._id = studentId;
    
    const students = await Student.find(matchQuery);
    
    // Collect all interactions from all students
    let allInteractions = [];
    
    students.forEach(student => {
      student.history.forEach(interaction => {
        // Apply filters
        let include = true;
        
        if (status && interaction.status !== status) include = false;
        if (fromDate && interaction.timestamp < new Date(fromDate)) include = false;
        if (toDate && interaction.timestamp > new Date(toDate)) include = false;
        
        if (include) {
          allInteractions.push({
            id: interaction._id,
            studentPhone: student.phone,
            studentName: student.name,
            question: interaction.question,
            studentAnswer: interaction.studentAnswer,
            correctAnswer: interaction.correctAnswer,
            status: interaction.status,
            timestamp: interaction.timestamp,
            studentLevel: student.level
          });
        }
      });
    });
    
    // Sort by timestamp (newest first)
    allInteractions.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    // Apply pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedLogs = allInteractions.slice(startIndex, endIndex);
    
    res.json({
      success: true,
      logs: paginatedLogs,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(allInteractions.length / limit),
        totalItems: allInteractions.length,
        hasNext: endIndex < allInteractions.length,
        hasPrev: page > 1
      },
      summary: {
        totalInteractions: allInteractions.length,
        correctAnswers: allInteractions.filter(log => log.status === 'correct').length,
        incorrectAnswers: allInteractions.filter(log => log.status === 'incorrect').length,
        uniqueStudents: [...new Set(allInteractions.map(log => log.studentPhone))].length
      }
    });
    
  } catch (error) {
    console.error("Error fetching interaction logs:", error);
    res.status(500).json({ success: false, error: "Failed to fetch interaction logs" });
  }
});

// Get detailed logs for a specific student
router.get("/:id/logs/detailed", async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    const student = await Student.findById(req.params.id);
    
    if (!student) {
      return res.status(404).json({ success: false, error: "Student not found" });
    }
    
    // Get paginated history
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    
    const detailedHistory = student.history
      .slice()
      .reverse() // Newest first
      .slice(startIndex, endIndex)
      .map(interaction => ({
        id: interaction._id,
        question: interaction.question,
        studentAnswer: interaction.studentAnswer,
        correctAnswer: interaction.correctAnswer,
        status: interaction.status,
        timestamp: interaction.timestamp,
        timeTaken: "Not tracked", // Could be enhanced later
        questionType: detectQuestionType(interaction.question)
      }));
    
    res.json({
      success: true,
      student: {
        id: student._id,
        name: student.name,
        phone: student.phone,
        level: student.level
      },
      logs: detailedHistory,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(student.history.length / limit),
        totalItems: student.history.length,
        hasNext: endIndex < student.history.length,
        hasPrev: page > 1
      }
    });
    
  } catch (error) {
    console.error("Error fetching detailed logs:", error);
    res.status(500).json({ success: false, error: "Failed to fetch detailed logs" });
  }
});

// Helper function to detect question type
function detectQuestionType(question) {
  const q = question.toLowerCase();
  if (q.includes('+')) return 'addition';
  if (q.includes('-')) return 'subtraction';
  if (q.includes('×') || q.includes('*')) return 'multiplication';
  if (q.includes('÷') || q.includes('/')) return 'division';
  return 'mixed';
}

export default router;