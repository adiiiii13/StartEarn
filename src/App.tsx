 
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';
import EmployeeDashboard from './components/EmployeeDashboard';
import RecruiterDashboard from './components/RecruiterDashboard';
import JobDetails from './components/JobDetails';
import Profile from './components/Profile';
import ProfileRouter from './components/ProfileRouter';
import Chat from './components/Chat';
import Navbar from './components/Navbar';
import ExploreIdeas from './components/ExploreIdeas';
import ExploreAITools from './components/ExploreAITools';
import RatingPage from './components/RatingPage';
import Pricing from './components/Pricing';
import UserProfile from './components/UserProfile';

function AppContent() {
  const { user } = useAuth();
  const location = useLocation();
  
  // Don't show navbar on landing page or auth page
  const showNavbar = user && location.pathname !== '/' && location.pathname !== '/auth';

  return (
    <div className="min-h-screen bg-gray-50">
      {showNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/employee-dashboard" element={<EmployeeDashboard />} />
        <Route path="/recruiter-dashboard" element={<RecruiterDashboard />} />
        <Route path="/job/:id" element={<JobDetails />} />
        <Route path="/profile" element={<ProfileRouter />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/chat/:userId" element={<Chat />} />
        <Route path="/user/:id" element={<UserProfile />} />
        <Route path="/explore-ideas" element={<ExploreIdeas />} />
        <Route path="/explore-ai-tools" element={<ExploreAITools />} />
        <Route path="/rate-us" element={<RatingPage />} />
        <Route path="/pricing" element={<Pricing />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;