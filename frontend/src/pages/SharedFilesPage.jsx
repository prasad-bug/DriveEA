import { useState, useEffect, useCallback } from 'react';
import { Share2, Lock } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatBytes, formatDate } from '../utils/formatters';

const SharedFilesPage = () => {
  const [files, setFiles] = useState([]);
  const [storageUsage, setStorageUsage] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const fetchShared = useCallback(async () => {
    try {
      const [sharedRes, storageRes] = await Promise.all([
        api.get('/files/shared'),
        api.get('/storage/usage'),
      ]);
      setFiles(sharedRes.data.files);
      setStorageUsage(storageRes.data);
    } catch {
      addToast('Failed to load shared files', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchShared();
  }, [fetchShared]);

  const handleUnshare = async (file) => {
    try {
      await api.post(`/files/${file._id}/share`, {});
      addToast(`"${file.originalName}" unshared`);
      fetchShared();
    } catch {
      addToast('Failed to update sharing status', 'error');
    }
  };

  return (
    <DashboardLayout storageUsage={storageUsage}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Shared Files</h1>
          <p className="text-sm text-gray-500">Files you have marked as shared (owner-protected access)</p>
        </div>

        {loading ? (
          <div className="py-16 flex justify-center">
            <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : files.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <Share2 className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">No shared files yet. Click the share icon on any file in My Drive.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {files.map((file) => (
              <div
                key={file._id}
                className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center justify-between gap-4 shadow-xs"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{file.originalName}</p>
                  <p className="text-xs text-gray-500">
                    {formatBytes(file.size)} • Updated {formatDate(file.updatedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-orange-50 text-orange-700">
                    <Lock className="w-3 h-3" />
                    Shared (Private)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleUnshare(file)}
                    className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition cursor-pointer"
                  >
                    Revoke
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default SharedFilesPage;
