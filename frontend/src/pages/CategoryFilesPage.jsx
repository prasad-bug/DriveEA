
import { useState, useEffect, useCallback } from 'react';
import { LayoutGrid, List, ArrowUpDown, Upload, Music, Video, Image as ImageIcon, FileText } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import FileCard from '../components/FileCard';
import AudioPlayer from '../components/AudioPlayer';
import UploadModal from '../components/UploadModal';
import PreviewModal from '../components/PreviewModal';
import ConfirmModal from '../components/ConfirmModal';
import api, { API_BASE_URL } from '../services/api';
import { useToast } from '../context/ToastContext';

const CategoryFilesPage = ({ title, subtitle, category = null, starred = false, recent = false }) => {
  const [files, setFiles] = useState([]);
  const [storageUsage, setStorageUsage] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('date');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const [selectedAudio, setSelectedAudio] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { addToast } = useToast();

  const fetchFiles = useCallback(async () => {
    setLoading(true);
    try {
      let url = `/files?sortBy=${sortBy}`;
      if (recent) url += '&recent=true';
      else if (starred) url += '&starred=true';
      else if (category) url += `&category=${category}`;
      else url += '&folderId=all';

      const [filesRes, storageRes] = await Promise.all([
        api.get(url),
        api.get('/storage/usage'),
      ]);
      setFiles(filesRes.data.files);
      setStorageUsage(storageRes.data);
      if (category === 'audio' && filesRes.data.files.length > 0) {
        setSelectedAudio((prev) => prev || filesRes.data.files[0]);
      }
    } catch {
      addToast('Failed to load files', 'error');
    } finally {
      setLoading(false);
    }
  }, [category, starred, recent, sortBy, addToast]);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const handleDownload = async (file) => {
    try {
      const res = await api.get(`/files/${file._id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', file.originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast('Failed to download file', 'error');
    }
  };

  const handleStar = async (file) => {
    try {
      await api.patch(`/files/${file._id}/star`);
      addToast(file.isStarred ? 'Removed from Starred' : 'Added to Starred');
      fetchFiles();
    } catch {
      addToast('Failed to update star status', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/files/${deleteTarget._id}`);
      addToast(`"${deleteTarget.originalName}" moved to Trash`);
      setDeleteTarget(null);
      fetchFiles();
    } catch {
      addToast('Failed to delete file', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const filteredFiles = searchQuery.trim()
    ? files.filter(
      (f) =>
        f.originalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (f.category && f.category.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    : files;

  const token = localStorage.getItem('driveea_token');
  const baseUrl = API_BASE_URL;
  const audioStreamUrl = selectedAudio
    ? `${baseUrl}/files/${selectedAudio._id}/stream?token=${encodeURIComponent(token || '')}`
    : null;

  const EmptyIcon =
    category === 'audio' ? Music : category === 'video' ? Video : category === 'image' ? ImageIcon : FileText;

  return (
    <DashboardLayout
      storageUsage={storageUsage}
      onOpenUploadModal={() => setShowUploadModal(true)}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-stone-900">{title}</h1>
            <p className="text-sm text-stone-500">{subtitle}</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-medium text-stone-600">
              <ArrowUpDown className="w-3.5 h-3.5 text-stone-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="date">Sort by Date</option>
                <option value="name">Sort by Name</option>
                <option value="size">Sort by Size</option>
              </select>
            </div>

            <div className="flex items-center bg-white border border-stone-200 rounded-xl p-1">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg cursor-pointer ${viewMode === 'grid' ? 'bg-orange-50 text-orange-600' : 'text-stone-500'
                  }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg cursor-pointer ${viewMode === 'list' ? 'bg-orange-50 text-orange-600' : 'text-stone-500'
                  }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Prominent Currently Selected Audio Player on Audio Page */}
        {category === 'audio' && selectedAudio && audioStreamUrl && (
          <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-600 mb-3">Now Playing</p>
            <AudioPlayer src={audioStreamUrl} file={selectedAudio} />
          </div>
        )}

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-44 rounded-2xl skeleton" />
            ))}
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className="bg-white rounded-3xl border border-stone-200/70 p-14 text-center space-y-4 shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-100 to-rose-50 flex items-center justify-center mx-auto">
              <EmptyIcon className="w-8 h-8 text-orange-600" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-stone-900">No {title} yet</h3>
              <p className="text-sm text-stone-500 max-w-md mx-auto">
                Upload your {title.toLowerCase()} to organize, stream, and preview them right here.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white text-sm font-semibold shadow-sm transition cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Upload {title}
            </button>
          </div>
        ) : (
          <div
            className={
              viewMode === 'grid'
                ? 'grid sm:grid-cols-2 lg:grid-cols-4 gap-4'
                : 'space-y-2'
            }
          >
            {filteredFiles.map((file) => (
              <FileCard
                key={file._id}
                file={file}
                viewMode={viewMode}
                onPreview={(f) => (category === 'audio' ? setSelectedAudio(f) : setPreviewFile(f))}
                onDownload={handleDownload}
                onDelete={setDeleteTarget}
                onStar={handleStar}
              />
            ))}
          </div>
        )}
      </div>

      <UploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUploadComplete={fetchFiles}
      />

      <PreviewModal
        file={previewFile}
        onClose={() => setPreviewFile(null)}
        onDownload={handleDownload}
      />

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Move to Trash?"
        message={`Are you sure you want to move "${deleteTarget?.originalName}" to Trash?`}
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </DashboardLayout>
  );
};

export default CategoryFilesPage;
