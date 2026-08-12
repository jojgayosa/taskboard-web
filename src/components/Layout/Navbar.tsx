import { useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard, User } from 'lucide-react';
import { useAuthStore } from '../../stores/auth.store';

export const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between shadow-sm">
      {/* Logo */}
      <button
        onClick={() => navigate('/dashboard')}
        className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
      >
        <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
          <LayoutDashboard size={18} className="text-white" />
        </div>
        <span className="text-lg font-bold text-gray-900">TaskBoard</span>
      </button>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* User info */}
        <div className="flex items-center gap-2.5 px-3 py-1.5 bg-gray-50 rounded-lg">
          <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center">
            <User size={14} className="text-primary-700" />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-gray-900 leading-none">
              {user?.username}
            </p>
            <p className="text-xs text-gray-500 leading-none mt-0.5">
              {user?.email}
            </p>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut size={16} />
          <span className="hidden sm:block">Logout</span>
        </button>
      </div>
    </nav>
  );
};
