import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Features from './components/Features'
import Footer from './components/Footer'
import Register from './pages/Register'
import Login from './pages/Login'
import Chat from './pages/Chat'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'
import './App.css'

function Home() {
  const { user } = useAuth()
  
  // If user is logged in, redirect to chat
  if (user) {
    return <Navigate to="/chat" replace />
  }
  
  return (
    <div>
      <Hero />
      <Features />
    </div>
  )
}

function ChatLayout() {
  return (
    <div>
      <Chat />
    </div>
  )
}

function App() {
  const location = useLocation()
  const hiddenFooterRoutes = ['/chat']
  const shouldShowFooter = !hiddenFooterRoutes.includes(location.pathname)

  return (
    <div>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/chat" element={<ProtectedRoute><ChatLayout /></ProtectedRoute>} />
      </Routes>
      {shouldShowFooter && <Footer />}
    </div>
  );
}

function AppWithRouter() {
  return (
    <Router>
      <AuthProvider>
        <App />
      </AuthProvider>
    </Router>
  )
}

export default AppWithRouter;
