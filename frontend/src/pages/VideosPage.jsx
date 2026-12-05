import { useState, useEffect, useCallback } from 'react';
import { Play, Upload, Download, Trash2, ArrowUpDown, Film } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import UploadModal from '../components/UploadModal';
import PreviewModal from '../components/PreviewModal';
import ConfirmModal from '../components/ConfirmModal';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatBytes, formatDate } from '../utils/formatters';

const VideosPage = () => {
  const [videos, setVideos] = useState([]);
  const [storageUsage, setStorageUsage] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { addToast } = useToast();

  const fetchVideos = useCallback(async () => {
    setLoading(true);
    try {
      const [filesRes, storageRes] = await Promise.all([
        api.get(`/files?category=video&sortBy=${sortBy}`),
        api.get('/storage/usage'),
      ]);
      setVideos(filesRes.data.files);
      setStorageUsage(storageRes.data);
    } catch {
      addToast('Failed to load videos', 'error');
    } finally {
      setLoading(false);
    }
  }, [sortBy, addToast]);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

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
      addToast('Failed to download video', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/files/${deleteTarget._id}`);
      addToast(`"${deleteTarget.originalName}" moved to Trash`);
      setDeleteTarget(null);
      fetchVideos();
    } catch {
      addToast('Failed to delete video', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const filteredVideos = searchQuery.trim()
    ? videos.filter((v) => v.originalName.toLowerCase().includes(searchQuery.toLowerCase()))
    : videos;

  return (
    <DashboardLayout
      storageUsage={storageUsage}
      onOpenUploadModal={() => setShowUploadModal(true)}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#292536]">Videos</h1>
            <p className="text-sm text-[#777681]">
              Stream, seek, and manage your MP4, WEBM, and MOV videos
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white border border-[#EAE8F0] rounded-xl px-3 py-2 text-xs font-medium text-[#292536]">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#FF5A36]" />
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
            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF5A36] to-[#FF6A24] text-white text-xs font-semibold shadow-sm cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload Video
            </button>
          </div>
        </div>

        {/* Video Library or Light Empty State */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="aspect-video rounded-2xl skeleton" />
            ))}
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#EAE8F0] p-8 sm:p-10 text-center space-y-5 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FF5A36] to-[#FF6A24] flex items-center justify-center mx-auto shadow-sm">
              <Film className="w-7 h-7 text-white" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-[#292536]">No videos uploaded yet</h3>
              <p className="text-sm text-[#777681]">
                Upload browser-compatible videos to stream with HTTP Range seeking and fullscreen playback.
              </p>
            </div>
            <div
              onClick={() => setShowUploadModal(true)}
              className="border-2 border-dashed border-[#EAE8F0] hover:border-[#FF5A36] rounded-2xl p-6 cursor-pointer transition bg-[#F5F4FA]/60"
            >
              <Upload className="w-6 h-6 text-[#FF5A36] mx-auto mb-2" />
              <p className="text-xs font-medium text-[#292536]">Click to upload or drag & drop video files</p>
              <p className="text-[11px] text-[#777681] mt-1">Supported formats: MP4, WEBM, MOV</p>
            </div>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredVideos.map((video) => (
              <div
                key={video._id}
                data-testid="file-item"
                data-filename={video.originalName}
                className="bg-white border border-[#EAE8F0] rounded-2xl overflow-hidden hover:border-[#FF5A36]/40 hover:shadow-md transition group"
              >
                <div
                  onClick={() => setPreviewFile(video)}
                  className="aspect-video bg-stone-900 flex items-center justify-center relative cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center text-white group-hover:scale-110 group-hover:bg-[#FF5A36] transition">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </div>
                  <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/70 text-[10px] font-semibold text-white">
                    VIDEO
                  </span>
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0 cursor-pointer" onClick={() => setPreviewFile(video)}>
                    <p className="text-sm font-semibold text-[#292536] truncate">{video.originalName}</p>
                    <p className="text-xs text-[#777681]">
                      {formatBytes(video.size)} • {formatDate(video.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      data-testid="download-file-btn"
                      onClick={() => handleDownload(video)}
                      className="p-1.5 text-[#777681] hover:text-[#FF5A36] hover:bg-orange-50 rounded-lg cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      data-testid="delete-file-btn"
                      onClick={() => setDeleteTarget(video)}
                      className="p-1.5 text-[#777681] hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <UploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUploadComplete={fetchVideos}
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

export default VideosPage;
