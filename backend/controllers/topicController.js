const Topic = require('../models/Topic');

// Create Topic
exports.createTopic = async (req, res) => {
  try {
    const { subjectId, name, estimatedHours, initialDifficulty } = req.body;

    const topic = await Topic.create({
      userId: req.user.id,
      subjectId,
      name,
      estimatedHours,
      initialDifficulty
    });

    res.status(201).json(topic);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Topics (for frontend Subjects page)
exports.getAllTopics = async (req, res) => {
  try {
    const topics = await Topic.find({ userId: req.user.id }).populate('subjectId', 'name');
    res.status(200).json(topics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Topics By Subject
exports.getTopicsBySubject = async (req, res) => {
  try {
    const topics = await Topic.find({
      subjectId: req.params.subjectId
    });
    res.status(200).json(topics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Topic
exports.deleteTopic = async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id);
    
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' });
    }
    
    // Check user ownership
    if (topic.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await topic.deleteOne();
    
    // Also delete associated study sessions
    const StudySession = require('../models/StudySession');
    await StudySession.deleteMany({ topicId: req.params.id });

    res.status(200).json({ id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};