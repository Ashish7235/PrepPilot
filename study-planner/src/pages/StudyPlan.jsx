import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Calendar as CalendarIcon, Clock, CheckCircle, XCircle, AlertCircle, BookOpen } from 'lucide-react';

const StudyPlan = () => {
  const [sessionsByDate, setSessionsByDate] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedbackSessionId, setFeedbackSessionId] = useState(null);
  const [feedbackDifficulty, setFeedbackDifficulty] = useState('Medium');
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/sessions');
      const sessions = Array.isArray(response.data) ? response.data : (response.data.sessions || []);
      
      // Group by date string (YYYY-MM-DD)
      const grouped = sessions.reduce((acc, session) => {
        const dateStr = new Date(session.date).toISOString().split('T')[0];
        if (!acc[dateStr]) acc[dateStr] = [];
        acc[dateStr].push(session);
        return acc;
      }, {});

      // Sort dates
      const sortedKeys = Object.keys(grouped).sort((a, b) => new Date(a) - new Date(b));
      const sortedGrouped = {};
      sortedKeys.forEach(k => { sortedGrouped[k] = grouped[k]; });

      setSessionsByDate(sortedGrouped);
    } catch (err) {
      console.error(err);
      setError('Failed to load study sessions.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status, difficulty = null) => {
    try {
      setProcessingId(id);
      await api.patch(`/sessions/${id}`, {
        status,
        feedbackDifficulty: difficulty
      });
      // Close modal and refresh
      setFeedbackSessionId(null);
      fetchSessions();
    } catch (err) {
      console.error(err);
      setError(`Failed to mark session as ${status}`);
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Done': return <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full border border-emerald-200 uppercase tracking-wide flex items-center gap-1"><CheckCircle className="w-3 h-3"/> Done</span>;
      case 'Skipped': return <span className="bg-red-100 text-red-800 text-xs font-bold px-3 py-1 rounded-full border border-red-200 uppercase tracking-wide flex items-center gap-1"><XCircle className="w-3 h-3"/> Skipped</span>;
      default: return <span className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full border border-amber-200 uppercase tracking-wide flex items-center gap-1"><Clock className="w-3 h-3"/> Pending</span>;
    }
  };

  const formatDateLabel = (dateStr) => {
    const d = new Date(dateStr);
    const today = new Date();
    today.setHours(0,0,0,0);
    const diff = Math.floor((d - today) / (1000 * 60 * 60 * 24));
    
    if (diff === 0) return "Today";
    if (diff === 1) return "Tomorrow";
    if (diff === -1) return "Yesterday";
    return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  };

  if (loading && Object.keys(sessionsByDate).length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-500">
      
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
          <CalendarIcon className="w-8 h-8 text-indigo-600" />
          Study Plan
        </h1>
        <p className="mt-2 text-gray-500 text-lg">Your upcoming and past study sessions across all subjects.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-lg flex items-start gap-3 shadow-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {Object.keys(sessionsByDate).length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300 shadow-sm">
          <CalendarIcon className="w-20 h-20 text-gray-200 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-800 mb-2">Your plan is empty</h3>
          <p className="text-gray-500 max-w-sm mx-auto">Create subjects and topics in the Subjects tab to automatically generate spaced-repetition study plans.</p>
        </div>
      ) : (
        <div className="space-y-12 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-indigo-100 before:via-indigo-200 before:to-indigo-50">
          
          {Object.entries(sessionsByDate).map(([dateStr, sessions]) => (
            <div key={dateStr} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
              
              <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-indigo-100 text-indigo-600 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 ml-0 md:ml-auto md:mr-auto z-10">
                <CalendarIcon className="w-4 h-4" />
              </div>
              
              <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl bg-white shadow-sm hover:shadow-md border border-gray-100 transition-all duration-300 ml-4 md:ml-0">
                <h3 className="font-bold text-xl text-gray-900 mb-4 sticky top-0 bg-white z-10 py-2 border-b border-gray-50">
                  {formatDateLabel(dateStr)}
                </h3>
                
                <div className="space-y-4">
                  {sessions.map(session => (
                    <div key={session._id} className="p-4 rounded-xl border border-gray-100 bg-gray-50 hover:bg-white hover:border-indigo-100 transition-colors">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-bold text-gray-900 text-lg mb-1">{session.topicId?.name || 'Unknown Topic'}</h4>
                          <p className="text-sm text-gray-500 flex items-center gap-1.5 font-medium">
                            <BookOpen className="w-4 h-4 text-indigo-500" />
                            {session.subjectId?.name || 'Unknown Subject'}
                          </p>
                        </div>
                        {getStatusBadge(session.status)}
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-600 mb-4 gap-4 bg-white px-3 py-2 rounded-lg border border-gray-100 inline-flex">
                        <span className="flex items-center gap-1.5 font-semibold text-gray-700">
                          <Clock className="w-4 h-4 text-blue-500" />
                          {session.plannedHours} Hours
                        </span>
                        {session.feedbackDifficulty && (
                          <span className="flex items-center gap-1.5 text-indigo-600 font-semibold border-l pl-4 border-gray-200">
                            Felt {session.feedbackDifficulty}
                          </span>
                        )}
                      </div>

                      {session.status === 'Pending' && (
                        <div className="flex gap-3">
                          <button
                            onClick={() => setFeedbackSessionId(session._id)}
                            className="flex-1 bg-indigo-600 text-white font-medium py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1"
                          >
                            Mark Done
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(session._id, 'Skipped')}
                            disabled={processingId === session._id}
                            className="flex-1 bg-white text-gray-700 border border-gray-300 font-medium py-2 px-4 rounded-lg hover:bg-gray-50 hover:text-red-600 transition-colors focus:ring-2 focus:ring-gray-200 disabled:opacity-50"
                          >
                            {processingId === session._id ? 'Saving...' : 'Skip'}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Feedback Modal */}
      {feedbackSessionId && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full transform animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Great job! 🎉</h3>
            <p className="text-gray-500 mb-6 text-sm">How difficult was this session? This helps AI adapt your future schedule.</p>
            
            <div className="space-y-3 mb-6">
              {['Easy', 'Medium', 'Hard'].map(diff => (
                <label 
                  key={diff} 
                  className={`flex items-center p-4 border rounded-xl cursor-pointer transition-all duration-200 ${
                    feedbackDifficulty === diff 
                      ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-200' 
                      : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="difficulty"
                    value={diff}
                    checked={feedbackDifficulty === diff}
                    onChange={(e) => setFeedbackDifficulty(e.target.value)}
                    className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                  />
                  <span className="ml-3 font-semibold text-gray-800">{diff}</span>
                </label>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setFeedbackSessionId(null)}
                className="flex-1 bg-gray-100 text-gray-700 font-semibold py-3 px-4 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleUpdateStatus(feedbackSessionId, 'Done', feedbackDifficulty)}
                disabled={processingId === feedbackSessionId}
                className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-3 px-4 rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md flex items-center justify-center"
              >
                {processingId === feedbackSessionId ? 'Saving...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudyPlan;