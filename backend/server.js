require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// Routes
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/subjects',  require('./routes/subjectRoutes'));
app.use('/api/topics',    require('./routes/topicRoutes'));
app.use('/api/exams',     require('./routes/examRoutes'));
app.use('/api/sessions',  require('./routes/studySessionRoutes'));
app.use('/api/planner',   require('./routes/plannerRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes')); // ← NEW
app.use('/api/ai', require('./routes/aiRoutes')); // ← ADD THIS
// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ message: 'Server is running' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 API Base URL: http://localhost:${PORT}/api`);
});