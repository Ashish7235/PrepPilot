import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { BookOpen, CheckCircle, Clock, Calendar, AlertCircle, ArrowRight, Zap } from 'lucide-react'

const getGreeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await api.get('/dashboard')
      setData(res.data)
    } catch {
      setError('Failed to load dashboard. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-indigo-600" />
        <p className="text-gray-400 text-sm animate-pulse">Loading your dashboard...</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
      <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
        <AlertCircle className="w-8 h-8 text-red-500" />
      </div>
      <h2 className="text-xl font-bold text-gray-800 mb-2">Something went wrong</h2>
      <p className="text-gray-500 mb-6 text-sm">{error}</p>
      <button onClick={fetchData} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors text-sm font-semibold shadow-lg shadow-indigo-200">
        Try Again
      </button>
    </div>
  )

  const {
    readinessScore = 0, totalSubjects = 0, totalTopics = 0,
    totalSessions = 0, completedSessions = 0, skippedSessions = 0,
    pendingSessions = 0, upcomingSessions = []
  } = data || {}

  const circumference = 2 * Math.PI * 60
  const offset = circumference - (readinessScore / 100) * circumference

  const scoreColor = readinessScore >= 70 ? '#10b981' : readinessScore >= 40 ? '#f59e0b' : '#ef4444'
  const scoreGradFrom = readinessScore >= 70 ? '#10b981' : readinessScore >= 40 ? '#f59e0b' : '#ef4444'
  const scoreGradTo = readinessScore >= 70 ? '#059669' : readinessScore >= 40 ? '#d97706' : '#dc2626'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-500">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            {getGreeting()}, {user?.name?.split(' ')[0] || 'there'} 👋
          </h1>
          <p className="text-gray-500 mt-1">Here's your study overview for today.</p>
        </div>
        <Link
          to="/study-plan"
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg shadow-indigo-200 hover:-translate-y-0.5 transform text-sm"
        >
          <Zap className="w-4 h-4" /> Start Studying
        </Link>
      </div>

      {/* Top Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">

        {/* Readiness Ring */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 flex flex-col items-center hover:shadow-md transition-shadow">
          <h2 className="text-base font-bold text-gray-700 mb-6">Exam Readiness</h2>
          <div className="relative">
            <svg className="-rotate-90 w-36 h-36" viewBox="0 0 160 160">
              <defs>
                <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={scoreGradFrom} />
                  <stop offset="100%" stopColor={scoreGradTo} />
                </linearGradient>
              </defs>
              <circle cx="80" cy="80" r="60" fill="none" stroke="#f3f4f6" strokeWidth="12" />
              <circle
                cx="80" cy="80" r="60" fill="none"
                stroke="url(#scoreGrad)" strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-extrabold" style={{ color: scoreColor }}>{readinessScore}%</span>
              <span className="text-xs text-gray-400 mt-1">readiness</span>
            </div>
          </div>
          <p className="mt-4 text-xs text-gray-400 text-center">Based on session completion and feedback</p>
        </div>

        {/* Stats */}
        <div className="lg:col-span-2 grid grid-cols-2 gap-4">
          {[
            { label: 'Total Subjects', value: totalSubjects, sub: `${totalTopics} topics`, icon: BookOpen,     bg: 'bg-blue-50',    icon_color: 'text-blue-500'    },
            { label: 'Pending',        value: pendingSessions,  sub: 'sessions to do',   icon: Clock,          bg: 'bg-amber-50',   icon_color: 'text-amber-500'   },
            { label: 'Completed',      value: completedSessions, sub: `of ${totalSessions} total`, icon: CheckCircle, bg: 'bg-emerald-50', icon_color: 'text-emerald-500' },
            { label: 'Skipped',        value: skippedSessions,  sub: 'needs catch-up',   icon: AlertCircle,    bg: 'bg-red-50',     icon_color: 'text-red-500'     },
          ].map(({ label, value, sub, icon: Icon, bg, icon_color }) => (
            <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-4 hover:shadow-md transition-all hover:-translate-y-0.5">
              <div className={`p-3 rounded-xl ${bg}`}>
                <Icon className={`w-6 h-6 ${icon_color}`} />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 mb-1">{label}</p>
                <p className="text-3xl font-extrabold text-gray-900">{value}</p>
                <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Sessions */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
        <div className="px-6 py-5 border-b border-gray-50 flex items-center justify-between">
          <h2 className="font-bold text-gray-800 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-500" />
            Upcoming Sessions
            <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full font-semibold ml-1">
              Next 7 days
            </span>
          </h2>
          <Link to="/study-plan" className="text-sm text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1 hover:gap-2 transition-all">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {upcomingSessions.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="font-semibold text-gray-700 mb-1">All caught up!</h3>
            <p className="text-sm text-gray-400">No upcoming sessions. Add subjects to generate a plan.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-50">
            {upcomingSessions.slice(0, 5).map((s, i) => (
              <li key={s._id || i} className="px-6 py-4 hover:bg-gray-50 transition-colors flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-indigo-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{s.topicId?.name || 'Unknown Topic'}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{s.subjectId?.name} · {s.plannedHours}h</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-gray-700">
                    {new Date(s.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                  </p>
                  <span className="text-xs bg-amber-50 text-amber-600 font-semibold px-2 py-0.5 rounded-full mt-1 inline-block">
                    Pending
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}