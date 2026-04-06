import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { sitesAPI } from '../services/api';
import { useAuthStore } from '../services/auth';

export default function Dashboard() {
  const { user } = useAuthStore();
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showNewSiteModal, setShowNewSiteModal] = useState(false);
  const [newSiteData, setNewSiteData] = useState({
    title: '',
    description: ''
  });

  useEffect(() => {
    fetchSites();
  }, []);

  const fetchSites = async () => {
    try {
      setLoading(true);
      const response = await sitesAPI.list();
      setSites(response.data.sites || []);
    } catch (err) {
      setError('Failed to load sites');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSite = async (e) => {
    e.preventDefault();
    if (!newSiteData.title.trim()) return;

    try {
      const response = await sitesAPI.create({
        title: newSiteData.title,
        description: newSiteData.description
      });
      setSites([response.data.site, ...sites]);
      setShowNewSiteModal(false);
      setNewSiteData({ title: '', description: '' });
    } catch (err) {
      setError('Failed to create site');
      console.error(err);
    }
  };

  const handleDeleteSite = async (id) => {
    if (!confirm('Are you sure you want to delete this site?')) return;

    try {
      await sitesAPI.delete(id);
      setSites(sites.filter(s => s.id !== id));
    } catch (err) {
      setError('Failed to delete site');
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Sites</h1>
          <p className="text-gray-600 mt-2">
            Manage your sites hosted at <span className="font-mono font-bold">{user?.subdomain}.ezs.app</span>
          </p>
        </div>

        <button
          onClick={() => setShowNewSiteModal(true)}
          className="btn btn-primary"
        >
          + New Site
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Sites Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="card p-6 h-64 skeleton" />
          ))}
        </div>
      ) : sites.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-5xl mb-4">📝</p>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No sites yet</h3>
          <p className="text-gray-600 mb-6">Create your first site to get started</p>
          <button
            onClick={() => setShowNewSiteModal(true)}
            className="btn btn-primary"
          >
            Create Site
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sites.map(site => (
            <div key={site.id} className="card-hover p-6 flex flex-col">
              {/* Site Preview */}
              <div className="w-full h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                <div className="text-gray-500 text-center">
                  <p className="text-sm font-medium">{site.title}</p>
                </div>
              </div>

              {/* Site Info */}
              <h3 className="text-lg font-bold text-gray-900 mb-1">{site.title}</h3>
              <p className="text-sm text-gray-600 mb-4 flex-grow">{site.description || 'No description'}</p>

              {/* Status */}
              <div className="flex items-center gap-2 mb-4">
                <span className={`badge ${site.is_published ? 'badge-success' : 'badge-warning'}`}>
                  {site.is_published ? 'Published' : 'Draft'}
                </span>
                {site.file_count && (
                  <span className="text-xs text-gray-500">{site.file_count} files</span>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4 border-t border-gray-200">
                <Link
                  to={`/sites/${site.id}/builder`}
                  className="flex-1 btn btn-primary btn-sm"
                >
                  Edit
                </Link>
                <a
                  href={`https://${user?.subdomain}.ezs.app`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 btn btn-secondary btn-sm"
                >
                  Visit
                </a>
                <button
                  onClick={() => handleDeleteSite(site.id)}
                  className="btn btn-danger btn-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Site Modal */}
      {showNewSiteModal && (
        <div className="modal-overlay" onClick={() => setShowNewSiteModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Create New Site</h2>

              <form onSubmit={handleCreateSite} className="space-y-4">
                <div>
                  <label className="form-label">Site Title</label>
                  <input
                    type="text"
                    value={newSiteData.title}
                    onChange={(e) => setNewSiteData({...newSiteData, title: e.target.value})}
                    className="input"
                    placeholder="My Awesome Site"
                    required
                  />
                </div>

                <div>
                  <label className="form-label">Description (optional)</label>
                  <textarea
                    value={newSiteData.description}
                    onChange={(e) => setNewSiteData({...newSiteData, description: e.target.value})}
                    className="input h-24 resize-none"
                    placeholder="Tell us about your site"
                  />
                </div>

                <div className="flex gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowNewSiteModal(false)}
                    className="flex-1 btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 btn btn-primary"
                  >
                    Create Site
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
