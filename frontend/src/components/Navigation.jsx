import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../services/auth';

export default function Navigation() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="dashboard-header shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2">
            <span className="text-2xl">🚀</span>
            <span className="text-xl font-bold text-primary-600">EZS</span>
          </Link>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/dashboard" className="text-gray-700 hover:text-primary-600 transition">
              Dashboard
            </Link>
            <a 
              href={`https://${user?.subdomain}.ezs.app`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-700 hover:text-primary-600 transition"
            >
              Visit Site
            </a>
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-4">
            <div className="text-sm">
              <p className="font-medium text-gray-900">{user?.username}</p>
              <p className="text-gray-500">{user?.email}</p>
            </div>
            
            <div className="dropdown relative">
              <button className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 font-bold flex items-center justify-center hover:bg-primary-200 transition">
                {user?.username?.charAt(0).toUpperCase()}
              </button>
              
              <div className="dropdown-menu absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 hidden group-hover:block">
                <Link to="/settings" className="block px-4 py-2 text-gray-700 hover:bg-gray-50">
                  Settings
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
