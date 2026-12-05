import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Folder,
  HardDrive,
  FileText,
  Clock,
  Trash2,
  Upload,
  FolderPlus,
  Image as ImageIcon,
  Music,
  Video,
  Database,
  LayoutGrid,
  List,
  ArrowUpDown,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import FileCard from '../components/FileCard';
import NewFolderModal from '../components/NewFolderModal';
import UploadModal from '../components/UploadModal';
import ConfirmModal from '../components/ConfirmModal';
import PreviewModal from '../components/PreviewModal';
import StorageDonut from '../components/StorageDonut';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatBytes } from '../utils/formatters';

const DashboardPage = () => {
  const [recentFiles, setRecentFiles] = useState([]);
  const [allFiles, setAllFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [storageUsage, setStorageUsage] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('date');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);

  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const fetchDashboardData = useCallback(async () => {
    try {
      const [recentRes, allRes, foldersRes, storageRes] = await Promise.all([
        api.get(`/files?recent=true&sortBy=${sortBy}`),
        api.get('/files?folderId=all'),
        api.get('/folders'),
        api.get('/storage/usage'),
      ]);
      setRecentFiles(recentRes.data.files);
      setAllFiles(allRes.data.files);
      setFolders(foldersRes.data.folders);
      setStorageUsage(storageRes.data);
    } catch {
      addToast('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  }, [sortBy, addToast]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await api.get(`/files/search?q=${encodeURIComponent(q)}`);
        setSearchResults(res.data.files);
      } catch {
        addToast('Search failed', 'error');
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, addToast]);

  const handleUpload = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    try {
      await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      addToast(`Uploaded "${file.name}"`);
      fetchDashboardData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleCreateFolder = async (name, reset) => {
    setCreatingFolder(true);
    try {
      await api.post('/folders', { name });
      addToast(`Folder "${name}" created`);
      reset();
      setShowFolderModal(false);
      fetchDashboardData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create folder', 'error');
    } finally {
      setCreatingFolder(false);
    }
  };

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

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'folder') {
        await api.delete(`/folders/${deleteTarget._id}`);
        addToast(`Folder "${deleteTarget.name}" deleted`);
      } else {
        await api.delete(`/files/${deleteTarget._id}`);
        addToast(`"${deleteTarget.originalName}" moved to Trash`);
        if (searchResults) {
          setSearchResults((prev) => prev.filter((f) => f._id !== deleteTarget._id));
        }
      }
      setDeleteTarget(null);
      fetchDashboardData();
    } catch {
      addToast('Failed to delete item', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleShare = async (file) => {
    try {
      await api.post(`/files/${file._id}/share`, {});
      addToast(file.isShared ? 'File unshared' : 'File marked as shared');
      fetchDashboardData();
    } catch {
      addToast('Failed to update share status', 'error');
    }
  };

  const handleStar = async (file) => {
    try {
      await api.patch(`/files/${file._id}/star`);
      addToast(file.isStarred ? 'Removed from Starred' : 'Added to Starred');
      fetchDashboardData();
    } catch {
      addToast('Failed to update star status', 'error');
    }
  };

  const categoryCounts = {
    document: allFiles.filter((f) => f.category === 'document').length,
    image: allFiles.filter((f) => f.category === 'image').length,
    audio: allFiles.filter((f) => f.category === 'audio').length,
    video: allFiles.filter((f) => f.category === 'video').length,
  };

  const categories = [
    { label: 'Documents', count: categoryCounts.document, icon: FileText, to: '/documents', color: 'from-orange-500 to-amber-500', bg: 'bg-orange-50 text-orange-600' },
    { label: 'Images', count: categoryCounts.image, icon: ImageIcon, to: '/images', color: 'from-rose-500 to-pink-500', bg: 'bg-rose-50 text-rose-600' },
    { label: 'Audio', count: categoryCounts.audio, icon: Music, to: '/audio', color: 'from-amber-500 to-yellow-500', bg: 'bg-amber-50 text-amber-600' },
    { label: 'Videos', count: categoryCounts.video, icon: Video, to: '/videos', color: 'from-red-600 to-orange-500', bg: 'bg-red-50 text-red-600' },
  ];

  const displayedFiles = searchResults !== null ? searchResults : recentFiles;
  const usedPct = storageUsage?.usedPercentage ?? 0;

  return (
    <DashboardLayout
      storageUsage={storageUsage}
      onUploadFile={handleUpload}
      onOpenNewFolder={() => setShowFolderModal(true)}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      uploading={uploading}
    >
      <div data-testid="dashboard-page" className="space-y-8">
        {/* Hero Welcome Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-stone-900 via-stone-800 to-orange-950 text-white p-6 sm:p-8 shadow-lg">
          <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-orange-500/20 blur-2xl pointer-events-none" />
          <div className="absolute right-20 -bottom-16 w-44 h-44 rounded-full bg-rose-500/20 blur-2xl pointer-events-none" />
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-orange-300 text-xs font-medium backdrop-blur-xs">
                DriveEA Cloud Workspace
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Welcome back, {user?.name?.split(' ')[0] || 'User'}
              </h1>
              <p className="text-sm text-stone-300">
                You have {storageUsage?.fileCount ?? 0} active files across {folders.length} folders.{' '}
                {storageUsage ? `${formatBytes(storageUsage.availableBytes)} available.` : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowUploadModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white text-sm font-semibold shadow-md shadow-orange-500/25 transition cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Upload Files
              </button>
              <button
                type="button"
                onClick={() => setShowFolderModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-medium backdrop-blur-xs transition cursor-pointer"
              >
                <FolderPlus className="w-4 h-4" />
                New Folder
              </button>
            </div>
          </div>
        </div>

        {/* 4 Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-stone-200/70 shadow-xs hover:shadow-md transition flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-stone-500">Total Files</p>
              <p className="text-2xl font-bold text-stone-900">{storageUsage?.fileCount ?? 0}</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-stone-200/70 shadow-xs hover:shadow-md transition flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center shrink-0">
              <Folder className="w-6 h-6 text-rose-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-stone-500">Total Folders</p>
              <p className="text-2xl font-bold text-stone-900">{folders.length}</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-stone-200/70 shadow-xs hover:shadow-md transition flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center shrink-0">
              <HardDrive className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-stone-500">Storage Used</p>
              <p className="text-2xl font-bold text-stone-900">
                {storageUsage ? formatBytes(storageUsage.usedBytes) : '0 B'}
              </p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-stone-200/70 shadow-xs hover:shadow-md transition flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center shrink-0">
              <Database className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-stone-500">Available</p>
              <p className="text-2xl font-bold text-stone-900">
                {storageUsage ? formatBytes(storageUsage.availableBytes) : '500 MB'}
              </p>
            </div>
          </div>
        </div>

        {/* 2-Column Reference 1 Layout: Main Workspace + Right Analytics Panel */}
        <div className="grid xl:grid-cols-12 gap-6 items-start">
          {/* Left / Center Main Column */}
          <div className="xl:col-span-8 space-y-6">
            {/* Inline Drag-and-Drop Upload Area */}
            {searchResults === null && (
              <div
                onClick={() => setShowUploadModal(true)}
                className="border-2 border-dashed border-violet-200 hover:border-[#6C55E8] bg-white/80 hover:bg-violet-50/40 rounded-3xl p-6 text-center cursor-pointer transition group"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF5A36] to-[#6C55E8] text-white flex items-center justify-center mx-auto mb-3 shadow-sm group-hover:scale-105 transition">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-stone-800">
                  Drag & drop files here or <span className="text-[#6C55E8]">click to upload</span>
                </p>
                <p className="text-xs text-stone-500 mt-1">
                  Documents, Images, Audio & Video supported
                </p>
              </div>
            )}

            {/* File Categories */}
            {searchResults === null && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {categories.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <button
                      key={cat.label}
                      type="button"
                      onClick={() => navigate(cat.to)}
                      className="bg-white rounded-2xl p-4 border border-stone-200/70 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition text-left cursor-pointer group"
                    >
                      <div className={`w-10 h-10 rounded-xl ${cat.bg} flex items-center justify-center mb-3`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <p className="text-sm font-semibold text-stone-900">{cat.label}</p>
                      <p className="text-xs text-stone-500 mt-0.5">{cat.count} files</p>
                    </button>
                  );
                })}
              </div>
            )}

            {loading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-32 rounded-2xl skeleton" />
                ))}
              </div>
            ) : null}
          </div>

          {/* Right Panel: Storage Donut + Category Breakdown + Recent Activity */}
          {searchResults === null && (
            <div className="xl:col-span-4 space-y-4">
              <div className="bg-white rounded-3xl p-5 border border-stone-200/70 shadow-xs">
                <h3 className="text-sm font-semibold text-stone-900 mb-2">Storage Overview</h3>
                <StorageDonut
                  usedBytes={storageUsage?.usedBytes}
                  quotaBytes={storageUsage?.quotaBytes}
                  usedPercentage={usedPct}
                />
                <div className="mt-4 pt-4 border-t border-stone-100 space-y-2.5">
                  {categories.map((c) => (
                    <div key={c.label} className="flex items-center justify-between text-xs">
                      <span className="text-stone-600 font-medium">{c.label}</span>
                      <span className="font-semibold text-stone-900">{c.count} files</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-stone-200/70 shadow-xs">
                <h3 className="text-sm font-semibold text-stone-900 mb-3">Recent Activity</h3>
                {recentFiles.length === 0 ? (
                  <p className="text-xs text-stone-500">No recent uploads yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {recentFiles.slice(0, 4).map((f) => (
                      <div key={f._id} className="flex items-center justify-between text-xs">
                        <span className="truncate font-medium text-stone-700 max-w-[180px]">{f.originalName}</span>
                        <span className="text-stone-400 shrink-0">{formatBytes(f.size)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <UploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUploadComplete={fetchDashboardData}
      />
      {false && (<>
            {/* Folders Section */}
            {searchResults === null && (
              <section>
                <h2 className="text-base font-semibold text-stone-900 mb-3">Recent Folders</h2>
                {folders.length === 0 ? (
                  <p className="text-sm text-stone-500 bg-white rounded-2xl p-6 border border-stone-200/70">
                    No folders yet. Click &quot;New Folder&quot; to organize your files.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {folders.map((folder) => (
                      <div
                        key={folder._id}
                        data-testid="folder-item"
                        data-foldername={folder.name}
                        onClick={() => navigate(`/my-drive?folderId=${folder._id}&folderName=${encodeURIComponent(folder.name)}`)}
                        className="bg-white rounded-2xl border border-stone-200/70 p-4 shadow-xs hover:shadow-md hover:border-orange-300 hover:-translate-y-0.5 transition flex items-center justify-between gap-2 cursor-pointer group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-100 to-amber-50 flex items-center justify-center shrink-0">
                            <Folder className="w-5 h-5 text-orange-600" />
                          </div>
                          <span className="text-sm font-semibold text-stone-900 truncate">{folder.name}</span>
                        </div>
                        <button
                          type="button"
                          data-testid="delete-folder-btn"
                          title="Delete folder"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget({ ...folder, type: 'folder' });
                          }}
                          className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Recent / Search Files Section */}
            <section>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-orange-600" />
                  <h2 className="text-base font-semibold text-stone-900">
                    {searchResults !== null ? `Search Results (${searchResults.length})` : 'Recent Files'}
                  </h2>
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
                      className={`p-1.5 rounded-lg cursor-pointer ${
                        viewMode === 'grid' ? 'bg-orange-50 text-orange-600' : 'text-stone-500'
                      }`}
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      className={`p-1.5 rounded-lg cursor-pointer ${
                        viewMode === 'list' ? 'bg-orange-50 text-orange-600' : 'text-stone-500'
                      }`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {displayedFiles.length === 0 ? (
                <div
                  data-testid="empty-files-state"
                  className="bg-white rounded-2xl border border-stone-200/70 p-12 text-center space-y-3"
                >
                  <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center mx-auto">
                    <FileText className="w-6 h-6 text-orange-500" />
                  </div>
                  <p className="text-sm font-medium text-stone-700">
                    {searchResults !== null
                      ? `No files matching "${searchQuery}"`
                      : 'No files uploaded yet.'}
                  </p>
                  <p className="text-xs text-stone-500">
                    Upload documents, images, audio, or videos to get started.
                  </p>
                </div>
              ) : (
                <div
                  className={
                    viewMode === 'grid'
                      ? 'grid sm:grid-cols-2 lg:grid-cols-4 gap-4'
                      : 'space-y-2'
                  }
                >
                  {displayedFiles.map((file) => (
                    <FileCard
                      key={file._id}
                      file={file}
                      viewMode={viewMode}
                      onPreview={setPreviewFile}
                      onDownload={handleDownload}
                      onDelete={setDeleteTarget}
                      onShare={handleShare}
                      onStar={handleStar}
                    />
                  ))}
                </div>
              )}
            </section>
      </>)}

      <NewFolderModal
        isOpen={showFolderModal}
        onClose={() => setShowFolderModal(false)}
        onCreate={handleCreateFolder}
        loading={creatingFolder}
      />

      <ConfirmModal
        isOpen={!!deleteTarget}
        title={deleteTarget?.type === 'folder' ? 'Delete Folder?' : 'Move to Trash?'}
        message={
          deleteTarget?.type === 'folder'
            ? `Are you sure you want to delete folder "${deleteTarget?.name}" and move its files to Trash?`
            : `Are you sure you want to move "${deleteTarget?.originalName}" to Trash?`
        }
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />

      <PreviewModal
        file={previewFile}
        onClose={() => setPreviewFile(null)}
        onDownload={handleDownload}
      />
    </DashboardLayout>
  );
};

export default DashboardPage;
