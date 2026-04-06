import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../services/auth';

export default function Settings() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [message, setMessage] = useState('');

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Settings</h1>

      {message && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
          {message}
        </div>
      )}

      {/* Account Info */}
      <div className="card p-6 mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Account Information</h2>

        <div className="space-y-4">
          <div>
            <label className="form-label">Username</label>
            <input
              type="text"
              value={user?.username || ''}
              disabled
              className="input bg-gray-50 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="form-label">Email</label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="input bg-gray-50 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="form-label">Subdomain</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={user?.subdomain || ''}
                disabled
                className="input bg-gray-50 cursor-not-allowed"
              />
              <span className="flex items-center text-gray-600">.ezs.app</span>
            </div>
          </div>

          <div>
            <label className="form-label">Site URL</label>
            <a
              href={`https://${user?.subdomain}.ezs.app`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-600 hover:text-primary-700 underline"
            >
              https://{user?.subdomain}.ezs.app
            </a>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="card border-2 border-red-200 p-6">
        <h2 className="text-2xl font-bold text-red-600 mb-6">Danger Zone</h2>

        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Logout</h3>
            <p className="text-gray-600 mb-4">Sign out from all your devices</p>
            <button
              onClick={handleLogout}
              className="btn btn-danger"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Help Section */}
      <div className="card p-6 mt-6 bg-blue-50 border border-blue-200">
        <h2 className="text-lg font-bold text-blue-900 mb-4">Need Help?</h2>
        <p className="text-blue-700 mb-4">
          Check out our documentation and guides to learn more about using EZS.
        </p>
        <div className="space-y-2">
          <p className="text-sm text-blue-600">
            📧 Email: support@ezs.app
          </p>
          <p className="text-sm text-blue-600">
            💬 Discord: <a href="#" className="underline">Join our community</a>
          </p>
        </div>
      </div>
    </div>
  );
}
