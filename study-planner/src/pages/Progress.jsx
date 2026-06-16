import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp, Target, Brain, AlertCircle, Zap, ArrowRight, ShieldAlert } from 'lucide-react';

const Progress = () => {
  const [weakTopics, setWeakTopics] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [weakRes, recsRes, sessionsRes] = await Promise.all([
        api.get('/ai/weak-topics').catch(() => ({ data: [] })),
        api.get('/ai/recommendations').catch(() => ({ data: [] })),
        api.get('/sessions').catch(() => ({ data: [] }))
      ]);

      const weakData = Array.isArray(weakRes.data) ? weakRes.data : (weakRes.data.weakTopics || []);
      const recsData = Array.isArray(recsRes.data) ? recsRes.data : (recsRes.data.recommendations || []);
      const sessData = Array.isArray(sessionsRes.data) ? sessionsRes.data : (sessionsRes.data.sessions || []);

      setWeakTopics(weakData);
      setRecommendations(recsData);
      
      // Process Chart Data (Last 7 Days)
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toISOString().split('T')[0];
      }).reverse();

      const dailyCounts = last7Days.map(dateStr => {
        const completed = sessData.filter(s => 
          s.status === 'Done' && new Date(s.date).toISOString().split('T')[0] === dateStr
        ).length;
        
        // Format label as 'Mon', 'Tue', etc.
        const dayLabel = new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' });
        return { name: dayLabel, fullDate: dateStr, sessions: completed };
      });

      setChartData(dailyCounts);

    } catch (err) {
      console.error(err);
      setError('Failed to load progress data.');
    } finally {
      setLoading(false);
    }
  };

  const getStrengthBadge = (status) => {
    switch(status) {
      case 'Strong': return <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wide">Strong</span>;
      case 'Medium': return <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wide">Medium</span>;
      case 'Weak': return <span className="bg-rose-100 text-rose-800 text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wide">Weak</span>;
      default: return <span className="bg-gray-100 text-gray-800 text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wide">Unknown</span>;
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
      
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
          <TrendingUp className="w-8 h-8 text-indigo-600" />
          Analytics & Insights
        </h1>
        <p className="mt-2 text-gray-500 text-lg">AI-powered analytics to optimize your learning path.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-lg flex items-start gap-3 shadow-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {/* Chart Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 mb-8 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Target className="w-6 h-6 text-indigo-500" /> 
              Study Consistency
            </h2>
            <p className="text-sm text-gray-500 mt-1">Sessions completed over the last 7 days</p>
          </div>
          <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-bold text-lg">
            {chartData.reduce((acc, curr) => acc + curr.sessions, 0)} <span className="text-sm font-medium">Total</span>
          </div>
        </div>
        
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 14 }} dy={10} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 14 }} />
              <Tooltip 
                cursor={{ fill: '#EEF2FF' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                labelStyle={{ fontWeight: 'bold', color: '#374151' }}
              />
              <Bar 
                dataKey="sessions" 
                fill="#4F46E5" 
                radius={[6, 6, 0, 0]}
                barSize={40}
                animationDuration={1500}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Weak Topics */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col hover:shadow-md transition-shadow">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-rose-500" />
              Weak Topics
            </h2>
            <p className="text-sm text-gray-500 mt-1">Areas requiring more focus based on your performance</p>
          </div>
          <div className="p-6 flex-grow">
            {weakTopics.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-8">
                <Brain className="w-12 h-12 text-gray-200 mb-3" />
                <p className="text-gray-500 font-medium">No weak topics detected yet.</p>
                <p className="text-sm text-gray-400 mt-1">Keep studying to get personalized insights!</p>
              </div>
            ) : (
              <ul className="space-y-6">
                {weakTopics.map(topic => (
                  <li key={topic._id || topic.name}>
                    <div className="flex justify-between items-end mb-2">
                      <h3 className="font-semibold text-gray-800">{topic.name}</h3>
                      {getStrengthBadge(topic.status)}
                    </div>
                    {/* Score Bar */}
                    <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                      <div 
                        className={`h-2.5 rounded-full ${topic.performance > 70 ? 'bg-emerald-500' : topic.performance > 40 ? 'bg-amber-500' : 'bg-rose-500'}`} 
                        style={{ width: `${Math.max(10, topic.performance || 0)}%`, transition: 'width 1s ease-out' }}
                      ></div>
                    </div>
                    <p className="text-xs text-right text-gray-500 mt-1">{Math.round(topic.performance || 0)}% Mastery</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-2xl shadow-lg border border-indigo-800 text-white flex flex-col hover:shadow-xl transition-shadow relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-8 -mt-8 w-40 h-40 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
          <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-40 h-40 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
          
          <div className="p-6 border-b border-indigo-800/50 relative z-10">
            <h2 className="text-xl font-bold flex items-center gap-2 text-indigo-50">
              <Zap className="w-6 h-6 text-yellow-400 fill-current" />
              Priority Recommendations
            </h2>
            <p className="text-sm text-indigo-200 mt-1">What you should study next for maximum impact</p>
          </div>
          
          <div className="p-6 flex-grow relative z-10">
            {recommendations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-8">
                <Brain className="w-12 h-12 text-indigo-400 mb-3 opacity-50" />
                <p className="text-indigo-200 font-medium">Not enough data to make recommendations.</p>
                <p className="text-sm text-indigo-300 mt-1">Complete more study sessions first.</p>
              </div>
            ) : (
              <ul className="space-y-4">
                {recommendations.slice(0, 5).map((rec, idx) => (
                  <li key={idx} className="bg-white/10 backdrop-blur-md rounded-xl p-4 flex items-center justify-between border border-white/5 hover:bg-white/20 transition-colors group">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-500/30 text-indigo-100 font-bold text-sm">
                        {idx + 1}
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">{rec.topicName || rec.name || 'Unknown'}</h3>
                        <p className="text-xs text-indigo-200 mt-0.5 flex items-center gap-1">
                          Priority Score: {Math.round(rec.priorityScore || 0)}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-indigo-300 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Progress;