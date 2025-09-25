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

export default router;