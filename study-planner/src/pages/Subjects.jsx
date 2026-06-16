import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { BookOpen, Plus, Trash2, Calendar, Clock, AlertCircle, Sparkles } from 'lucide-react';

const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Form State
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    subjectName: '',
    topicName: '',
    examDate: '',
    estimatedHours: 2,
    difficulty: 'Medium'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [subsRes, topicsRes] = await Promise.all([
        api.get('/subjects'),
        api.get('/topics')
      ]);
      
      // Handle both formats gracefully
      const subsData = Array.isArray(subsRes.data) ? subsRes.data : (subsRes.data.subjects || []);
      const topsData = Array.isArray(topicsRes.data) ? topicsRes.data : (topicsRes.data.topics || []);
      
      setSubjects(subsData);
      setTopics(topsData);
    } catch (err) {
      console.error(err);
      setError('Failed to load subjects. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      // 1. Create Subject
      const subRes = await api.post('/subjects', { name: formData.subjectName });
      const subjectId = subRes.data._id;

      // 2. Create Topic
      const topicRes = await api.post('/topics', {
        subjectId,
        name: formData.topicName,
        estimatedHours: Number(formData.estimatedHours),
        initialDifficulty: formData.difficulty
      });
      const topicId = topicRes.data._id;

      // 3. Generate Study Plan
      await api.post('/planner/generate', {
        subjectId,
        topicId,
        estimatedHours: Number(formData.estimatedHours),
        difficulty: formData.difficulty,
        examDate: formData.examDate
      });

      // Reset form & reload
      setFormData({
        subjectName: '',
        topicName: '',
        examDate: '',
        estimatedHours: 2,
        difficulty: 'Medium'
      });
      setShowForm(false);
      fetchData();

    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to create subject and study plan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this subject and all its topics/sessions?')) return;
    
    try {
      await api.delete(`/subjects/${id}`);
      fetchData();
    } catch (err) {
      console.error(err);
      setError('Failed to delete subject.');
    }
  };

  const handleDeleteTopic = async (topicId) => {
    if (!window.confirm('Are you sure you want to delete this topic?')) return;
    try {
      await api.delete(`/topics/${topicId}`);
      fetchData();
    } catch (err) {
      console.error(err);
      setError('Failed to delete topic.');
    }
  };

  const getDifficultyColor = (diff) => {
    switch(diff) {
      case 'Easy': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Medium': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Hard': return 'bg-rose-100 text-rose-800 border-rose-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-indigo-600" />
            My Subjects
          </h1>
          <p className="mt-2 text-gray-500">Manage your subjects, topics, and auto-generate study plans.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="mt-4 md:mt-0 flex items-center gap-2 px-6 py-3 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-800 transition-all duration-200 shadow-md"
        >
          {showForm ? 'Cancel' : <><Plus className="w-5 h-5" /> Add New Subject</>}
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {/* Add Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8 mb-10 transform origin-top animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="w-6 h-6 text-indigo-600" />
            <h2 className="text-xl font-bold text-gray-800">Create Adaptive Plan</h2>
          </div>
          
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">Subject Name</label>
              <input
                required
                name="subjectName"
                value={formData.subjectName}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                placeholder="e.g., Data Structures"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">Topic Name</label>
              <input
                required
                name="topicName"
                value={formData.topicName}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                placeholder="e.g., Binary Trees"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">Exam Date</label>
              <input
                required
                type="date"
                name="examDate"
                value={formData.examDate}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                min={new Date().toISOString().split("T")[0]}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700">Est. Hours</label>
                <input
                  required
                  type="number"
                  min="1"
                  name="estimatedHours"
                  value={formData.estimatedHours}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700">Difficulty</label>
                <select
                  name="difficulty"
                  value={formData.difficulty}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            <div className="md:col-span-2 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 transition-all duration-300 flex items-center justify-center gap-2"
              >
                {saving ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                ) : (
                  <>Generate Study Plan <Sparkles className="w-5 h-5" /></>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Subject List */}
      {subjects.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">No subjects yet</h3>
          <p className="text-gray-500">Create your first subject to start tracking your learning progress.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {subjects.map(subject => {
            const subjectTopics = topics.filter(t => t.subjectId?._id === subject._id || t.subjectId === subject._id);
            
            return (
              <div key={subject._id} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 border border-gray-100 overflow-hidden flex flex-col group">
                <div className="p-6 border-b border-gray-50 flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1 line-clamp-1" title={subject.name}>{subject.name}</h3>
                    <p className="text-sm text-gray-500">{subjectTopics.length} Topics</p>
                  </div>
                  <button
                    onClick={() => handleDelete(subject._id)}
                    className="text-red-400 hover:text-red-600 transition-colors p-2 rounded-full hover:bg-red-50 bg-white shadow-sm border border-red-100"
                    title="Delete Subject"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6 flex-grow bg-gray-50/50">
                  {subjectTopics.length === 0 ? (
                    <p className="text-sm text-gray-400 italic">No topics assigned yet.</p>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {subjectTopics.map(topic => (
                        <div 
                          key={topic._id} 
                          className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-center gap-3">
                            <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${getDifficultyColor(topic.initialDifficulty)}`}>
                              {topic.initialDifficulty}
                            </span>
                            <span className="font-semibold text-gray-800">{topic.name}</span>
                          </div>
                          <button 
                            onClick={() => handleDeleteTopic(topic._id)}
                            className="text-gray-400 hover:text-red-500 p-1.5 rounded-md hover:bg-red-50 transition-colors"
                            title="Delete Topic"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Subjects;