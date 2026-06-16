const Exam = require('../models/Exam');

// Create Exam
exports.createExam = async (req, res) => {
  try {

    const { name, examDate, description } = req.body;

    const exam = await Exam.create({
      userId: req.user._id,
      name,
      examDate,
      description
    });

    res.status(201).json(exam);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};

// Get All Exams
exports.getExams = async (req, res) => {
  try {

    const exams = await Exam.find({
      userId: req.user._id
    });

    res.status(200).json(exams);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};