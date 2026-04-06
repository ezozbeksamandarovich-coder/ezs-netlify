import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { sitesAPI, filesAPI } from '../services/api';

export default function SiteBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [site, setSite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('html');
  const [files, setFiles] = useState([]);
  const [uploadingFile, setUploadingFile] = useState(false);

  useEffect(() => {
    fetchSite();
  }, [id]);

  const fetchSite = async () => {
    try {
      const response = await sitesAPI.get(id);
      setSite(response.data.site);
      setFiles(response.data.site.files || []);
    } catch (err) {
      console.error('Failed to load site:', err);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await sitesAPI.update(id, {
        html_content: site.html_content,
        css_content: site.css_content
      });
      alert('Site saved successfully!');
    } catch (err) {
      alert('Failed to save site');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    try {
      await sitesAPI.update(id, { is_published: 1 });
      setSite({...site, is_published: 1});
      alert('Site published!');
    } catch (err) {
      alert('Failed to publish site');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFile(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('site_id', id);
      
      const response = await filesAPI.upload(formData);
      setFiles([...files, response.data.file]);
      alert('File uploaded successfully!');
    } catch (err) {
      alert('Failed to upload file');
      console.error(err);
    } finally {
      setUploadingFile(false);
    }
  };

  const insertImageToHTML = (fileId, filename) => {
    const imageTag = `<img src="${filesAPI.view(fileId)}" alt="${filename}" style="max-width: 100%; height: auto;" />`;
    setSite({
      ...site,
      html_content: site.html_content + '\n' + imageTag
    });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center">Loading site...</div>
      </div>
    );
  }

  if (!site) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center">Site not found</div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{site.title}</h1>
          <p className="text-sm text-gray-600">
            {site.is_published ? '✅ Published' : '⚠️ Draft'}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => navigate('/dashboard')}
            className="btn btn-ghost"
          >
            Back
          </button>
          {!site.is_published && (
            <button
              onClick={handlePublish}
              className="btn btn-secondary"
            >
              Publish
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn btn-primary"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {/* Main Editor Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Code Editor */}
        <div className="flex-1 flex flex-col border-r border-gray-200 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-200 bg-gray-50">
            <button
              onClick={() => setActiveTab('html')}
              className={`px-4 py-2 font-medium border-b-2 transition ${
                activeTab === 'html'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              HTML
            </button>
            <button
              onClick={() => setActiveTab('css')}
              className={`px-4 py-2 font-medium border-b-2 transition ${
                activeTab === 'css'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              CSS
            </button>
            <button
              onClick={() => setActiveTab('files')}
              className={`px-4 py-2 font-medium border-b-2 transition ${
                activeTab === 'files'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Files ({files.length})
            </button>
          </div>

          {/* Editor */}
          <div className="flex-1 overflow-hidden">
            {activeTab === 'html' && (
              <textarea
                value={site.html_content}
                onChange={(e) => setSite({...site, html_content: e.target.value})}
                className="w-full h-full p-4 font-mono text-sm resize-none focus:outline-none"
                spellCheck="false"
                placeholder="<h1>Your HTML content here</h1>"
              />
            )}

            {activeTab === 'css' && (
              <textarea
                value={site.css_content}
                onChange={(e) => setSite({...site, css_content: e.target.value})}
                className="w-full h-full p-4 font-mono text-sm resize-none focus:outline-none"
                spellCheck="false"
                placeholder="body { ... }"
              />
            )}

            {activeTab === 'files' && (
              <div className="p-6 overflow-y-auto h-full">
                <h3 className="text-lg font-semibold mb-4">Uploaded Files</h3>

                {/* Upload Zone */}
                <label className="upload-zone mb-6">
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    disabled={uploadingFile}
                    className="hidden"
                  />
                  <div>
                    <p className="text-2xl mb-2">📁</p>
                    <p className="font-medium text-gray-700">
                      {uploadingFile ? 'Uploading...' : 'Click to upload or drag and drop'}
                    </p>
                    <p className="text-sm text-gray-500">Images, PDFs up to 5MB</p>
                  </div>
                </label>

                {/* Files List */}
                {files.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No files uploaded yet</p>
                ) : (
                  <div className="space-y-2">
                    {files.map(file => (
                      <div key={file.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{file.filename}</p>
                          <p className="text-xs text-gray-500">
                            {(file.file_size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                        {file.mime_type?.startsWith('image/') && (
                          <button
                            onClick={() => insertImageToHTML(file.id, file.filename)}
                            className="btn btn-sm btn-secondary text-xs"
                          >
                            Insert
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Preview */}
        <div className="flex-1 flex flex-col border-l border-gray-200 overflow-hidden bg-white">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Preview</h3>
          </div>
          <div className="flex-1 overflow-auto bg-gray-100">
            <iframe
              title="Site Preview"
              srcDoc={`
                <!DOCTYPE html>
                <html>
                <head>
                  <meta charset="UTF-8">
                  <meta name="viewport" content="width=device-width, initial-scale=1.0">
                  <style>${site.css_content}</style>
                </head>
                <body>${site.html_content}</body>
                </html>
              `}
              className="w-full h-full border-0"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
