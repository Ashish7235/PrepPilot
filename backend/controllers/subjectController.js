const Subject = require('../models/Subject');

// Create Subject
exports.createSubject = async (req, res) => {
  try {
    const { name, priority } = req.body;

    if (!name) {
      return res.status(400).json({
        message: 'Subject name is required'
      });
    }

    const subject = await Subject.create({
      userId: req.user.id,
      name,
      priority
    });

    res.status(201).json(subject);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Failed to create subject'
    });
  }
};

// Get All Subjects
exports.getSubjects = async (req, res) => {
  try {

    const subjects = await Subject.find({
      userId: req.user.id
    });

    res.status(200).json(subjects);

  } catch (error) {

    res.status(500).json({
      message: 'Failed to fetch subjects'
    });

  }
};