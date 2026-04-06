import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, List, LogOut, TrendingUp, X } from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: Home, roles: ['ADMIN', 'ANALYST', 'VIEWER'] },
    { name: 'Records', path: '/records', icon: List, roles: ['ADMIN', 'ANALYST'] },
  ];

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 md:hidden"
          onClick={onClose}
        />
      )}

      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 glass flex flex-col p-6 transition-transform duration-300 md:translate-x-0 md:static md:h-screen md:top-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between gap-3 mb-10 px-2 text-white">
          <div className="flex items-center gap-3">
            <TrendingUp className="text-primary-500 w-8 h-8" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              Zorvyn
            </h1>
          </div>
          <button 
            onClick={onClose}
            className="md:hidden p-2 text-gray-500 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-2">
          {menuItems.map((item) => (
            (item.roles.includes(user?.role)) && (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => { if(window.innerWidth < 768) onClose(); }}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  location.pathname === item.path
                    ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.name}</span>
              </Link>
            )
          ))}
        </nav>

        <div className="pt-6 border-t border-white/10">
          <div className="px-4 mb-4">
            <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">User</p>
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <span className="inline-block px-2 py-0.5 mt-1 text-[10px] font-bold bg-primary-500/20 text-primary-400 rounded-full border border-primary-500/30 uppercase">
              {user?.role}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-400/10 transition-all font-medium"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
