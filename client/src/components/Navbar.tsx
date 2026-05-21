import { Link, useNavigate } from '@tanstack/react-router';
import { useAuthStore } from '../stores/auth.store';
import { Briefcase, LogOut, User, LayoutDashboard } from 'lucide-react';

export function Navbar() {
  const { user, logout, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate({ to: '/login' });
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-indigo-600">
            <Briefcase className="w-6 h-6" />
            JobBoard
          </Link>

          <div className="flex items-center gap-4">
            <Link
              to="/jobs"
              className="text-gray-600 hover:text-indigo-600 transition-colors"
            >
              Browse Jobs
            </Link>

            {isAuthenticated() ? (
              <>
                <Link
                  to="/dashboard"
                  className="flex items-center gap-1 text-gray-600 hover:text-indigo-600 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <User className="w-4 h-4" />
                  <span>{user?.fullName}</span>
                  <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full text-xs capitalize">
                    {user?.role}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-gray-500 hover:text-red-600 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-600 hover:text-indigo-600 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
