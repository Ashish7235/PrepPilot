import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { BookOpen, LayoutDashboard, Calendar, BarChart2, LogOut } from 'lucide-react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (!user) return null

  const links = [
    { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard'  },
    { to: '/subjects',   icon: BookOpen,         label: 'Subjects'   },
    { to: '/study-plan', icon: Calendar,         label: 'Study Plan' },
    { to: '/progress',   icon: BarChart2,        label: 'Progress'   },
  ]

  return (
    <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-3 flex items-center justify-between shadow-sm">
      {/* Logo */}
      <Link to="/dashboard" className="flex items-center gap-2 text-indigo-600 font-extrabold text-xl tracking-tight">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md shadow-indigo-200">
          <BookOpen size={16} className="text-white" />
        </div>
        StudyAI
      </Link>

      {/* Nav Links */}
      <div className="hidden md:flex items-center gap-1">
        {links.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                active
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Icon size={15} />
              {label}
            </Link>
          )
        })}
      </div>

      {/* User + Logout */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold shadow-sm">
            {user.name ? user.name[0].toUpperCase() : 'U'}
          </div>
          <span className="text-sm font-semibold text-gray-700 hidden sm:block">
            {user.name ? user.name.split(' ')[0] : 'User'}
          </span>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-red-500 transition-colors px-3 py-2 rounded-lg hover:bg-red-50"
        >
          <LogOut size={15} />
          <span className="hidden sm:block">Logout</span>
        </button>
      </div>
    </nav>
  )
}