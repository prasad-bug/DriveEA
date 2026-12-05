import { useState, useEffect, useCallback } from 'react';
import { Trash2, RotateCcw } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import ConfirmModal from '../components/ConfirmModal';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatBytes, formatDate } from '../utils/formatters';

const TrashPage = () => {
  const [files, setFiles] = useState([]);
  const [storageUsage, setStorageUsage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { addToast } = useToast();

  const fetchTrash = useCallback(async () => {
    try {
      const [trashRes, storageRes] = await Promise.all([
        api.get('/trash'),
        api.get('/storage/usage'),
      ]);
      setFiles(trashRes.data.files);
      setStorageUsage(storageRes.data);
    } catch {
      addToast('Failed to load Trash', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchTrash();
  }, [fetchTrash]);

  const handleRestore = async (file) => {
    try {
      await api.post(`/trash/${file._id}/restore`);
      addToast(`"${file.originalName}" restored`);
      fetchTrash();
    } catch {
      addToast('Failed to restore file', 'error');
    }
  };

  const handlePermanentDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/trash/${deleteTarget._id}`);
      addToast(`"${deleteTarget.originalName}" permanently deleted`);
      setDeleteTarget(null);
      fetchTrash();
    } catch {
      addToast('Failed to delete file permanently', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout storageUsage={storageUsage}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Trash</h1>
          <p className="text-sm text-gray-500">Restore deleted files or remove them permanently</p>
        </div>

        {loading ? (
          <div className="py-16 flex justify-center">
            <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : files.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <Trash2 className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">Trash is empty.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {files.map((file) => (
              <div
                key={file._id}
                data-testid="trash-item"
                className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center justify-between gap-4 shadow-xs"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{file.originalName}</p>
                  <p className="text-xs text-gray-500">
                    {formatBytes(file.size)} • Deleted {formatDate(file.deletedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    data-testid="restore-file-btn"
                    onClick={() => handleRestore(file)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-orange-700 bg-orange-50 hover:bg-orange-100 rounded-lg transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore
                  </button>
                  <button
                    type="button"
                    data-testid="permanent-delete-btn"
                    onClick={() => setDeleteTarget(file)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Forever
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Forever?"
        message={`"${deleteTarget?.originalName}" will be permanently deleted and cannot be recovered.`}
        confirmLabel="Delete Forever"
        onConfirm={handlePermanentDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </DashboardLayout>
  );
};

export default TrashPage;
