import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Subjects from './pages/Subjects'
import StudyPlan from './pages/StudyPlan'
import Progress from './pages/Progress'
import { useAuth } from './context/AuthContext'
import AIChatbot from './components/AIChatbot'

function Layout({ children }) {
  const { user } = useAuth()
  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {user && <Navbar />}
      <main className="max-w-6xl mx-auto px-4 py-6 animate-in fade-in duration-500">{children}</main>
      {user && <AIChatbot />}
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Layout>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/subjects" element={<ProtectedRoute><Subjects /></ProtectedRoute>} />
            <Route path="/study-plan" element={<ProtectedRoute><StudyPlan /></ProtectedRoute>} />
            <Route path="/progress" element={<ProtectedRoute><Progress /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </Layout>
      </AuthProvider>
    </BrowserRouter>
  )
}