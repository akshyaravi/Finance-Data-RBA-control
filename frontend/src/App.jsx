import { useState, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import { Menu } from 'lucide-react';

// Lazy load pages for better performance
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Records = lazy(() => import('./pages/Records'));

const PageLoader = () => (
  <div className="flex items-center justify-center h-screen bg-slate-950">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
  </div>
);

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) return <PageLoader />;

  if (!user) return <Navigate to="/login" />;
  
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" />;

  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
};

function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-950">
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/*" element={
          <ProtectedRoute>
            <div className="flex w-full min-h-screen relative">
              {/* Mobile Header (Hidden on Desktop) */}
              <div className="md:hidden fixed top-0 left-0 right-0 h-16 glass flex items-center justify-between px-6 z-40">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center shadow-lg shadow-primary-500/20">
                    <span className="text-white font-bold text-lg">Z</span>
                  </div>
                  <span className="text-white font-bold tracking-tight text-xl">Zorvyn</span>
                </div>
                <button 
                  onClick={() => setSidebarOpen(true)}
                  className="p-2 text-gray-400 hover:text-white transition-colors active:scale-95"
                >
                  <Menu size={24} />
                </button>
              </div>

              {/* Sidebar with mobile state */}
              <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
              
              {/* Main Content Wrapper */}
              <main className="flex-1 w-full flex flex-col min-h-screen bg-slate-950">
                <div className="flex-1 overflow-y-auto pt-20 md:pt-0 p-4 sm:p-6 md:p-8 lg:p-10">
                  <div className="max-w-7xl mx-auto w-full">
                    <Routes>
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/records" element={<Records />} />
                      <Route path="*" element={<Navigate to="/dashboard" />} />
                    </Routes>
                  </div>
                </div>
              </main>
            </div>
          </ProtectedRoute>
        } />
      </Routes>
      </Suspense>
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
