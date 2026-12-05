import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Folder, LayoutGrid, List, ChevronRight, Home, Trash2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import FileCard from '../components/FileCard';
import NewFolderModal from '../components/NewFolderModal';
import ConfirmModal from '../components/ConfirmModal';
import PreviewModal from '../components/PreviewModal';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const MyDrivePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialFolderId = searchParams.get('folderId');
  const initialFolderName = searchParams.get('folderName');

  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [storageUsage, setStorageUsage] = useState(null);
  const [currentFolder, setCurrentFolder] = useState(
    initialFolderId ? { _id: initialFolderId, name: initialFolderName || 'Folder' } : null
  );
  const [breadcrumbs, setBreadcrumbs] = useState(
    initialFolderId ? [{ _id: initialFolderId, name: initialFolderName || 'Folder' }] : []
  );
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);

  const { addToast } = useToast();

  const fetchDriveData = useCallback(async () => {
    setLoading(true);
    try {
      const folderParam = currentFolder ? `?parentFolder=${currentFolder._id}` : '';
      const fileParam = currentFolder ? `?folderId=${currentFolder._id}` : '';
      const [foldersRes, filesRes, storageRes] = await Promise.all([
        api.get(`/folders${folderParam}`),
        api.get(`/files${fileParam}`),
        api.get('/storage/usage'),
      ]);
      setFolders(foldersRes.data.folders);
      setFiles(filesRes.data.files);
      setStorageUsage(storageRes.data);
    } catch {
      addToast('Failed to load My Drive', 'error');
    } finally {
      setLoading(false);
    }
  }, [currentFolder, addToast]);

  useEffect(() => {
    fetchDriveData();
  }, [fetchDriveData]);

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

  const handleOpenFolder = (folder) => {
    setCurrentFolder(folder);
    setBreadcrumbs((prev) => [...prev, folder]);
  };

  const handleBreadcrumbClick = (index) => {
    if (index === -1) {
      setCurrentFolder(null);
      setBreadcrumbs([]);
      setSearchParams({});
    } else {
      const target = breadcrumbs[index];
      setCurrentFolder(target);
      setBreadcrumbs(breadcrumbs.slice(0, index + 1));
    }
  };

  const handleUpload = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    if (currentFolder) {
      formData.append('folderId', currentFolder._id);
    }
    setUploading(true);
    try {
      await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      addToast(`Uploaded "${file.name}"`);
      fetchDriveData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleCreateFolder = async (name, reset) => {
    setCreatingFolder(true);
    try {
      await api.post('/folders', {
        name,
        parentFolder: currentFolder ? currentFolder._id : null,
      });
      addToast(`Folder "${name}" created`);
      reset();
      setShowFolderModal(false);
      fetchDriveData();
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
      }
      setDeleteTarget(null);
      fetchDriveData();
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
      fetchDriveData();
    } catch {
      addToast('Failed to update share status', 'error');
    }
  };

  const handleStar = async (file) => {
    try {
      await api.patch(`/files/${file._id}/star`);
      addToast(file.isStarred ? 'Removed from Starred' : 'Added to Starred');
      fetchDriveData();
    } catch {
      addToast('Failed to update star status', 'error');
    }
  };

  const displayedFiles = searchResults !== null ? searchResults : files;

  return (
    <DashboardLayout
      storageUsage={storageUsage}
      onUploadFile={handleUpload}
      onOpenNewFolder={() => setShowFolderModal(true)}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      uploading={uploading}
    >
      <div data-testid="my-drive-page" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
            <button
              onClick={() => handleBreadcrumbClick(-1)}
              className="flex items-center gap-1.5 hover:text-orange-600 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>My Drive</span>
            </button>
            {breadcrumbs.map((crumb, idx) => (
              <div key={crumb._id} className="flex items-center gap-2">
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <button
                  onClick={() => handleBreadcrumbClick(idx)}
                  className="hover:text-orange-600 cursor-pointer font-semibold text-gray-900"
                >
                  {crumb.name}
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewMode === 'grid' ? 'bg-orange-50 text-orange-600' : 'text-gray-500'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewMode === 'list' ? 'bg-orange-50 text-orange-600' : 'text-gray-500'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-16 flex justify-center">
            <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {searchResults === null && folders.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-gray-700 mb-3">Folders</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {folders.map((folder) => (
                    <div
                      key={folder._id}
                      data-testid="folder-item"
                      data-foldername={folder.name}
                      onClick={() => handleOpenFolder(folder)}
                      className="bg-white rounded-2xl border border-gray-100 p-4 shadow-xs hover:shadow-md hover:border-orange-200 transition flex items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center shrink-0">
                          <Folder className="w-5 h-5 text-orange-600" />
                        </div>
                        <span className="text-sm font-semibold text-gray-900 truncate">{folder.name}</span>
                      </div>
                      <button
                        type="button"
                        data-testid="delete-folder-btn"
                        title="Delete folder"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget({ ...folder, type: 'folder' });
                        }}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section>
              <h2 className="text-sm font-semibold text-gray-700 mb-3">
                {searchResults !== null ? `Search Results (${searchResults.length})` : 'Files'}
              </h2>
              {displayedFiles.length === 0 ? (
                <div
                  data-testid="empty-files-state"
                  className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-sm text-gray-500"
                >
                  {searchResults !== null ? `No files matching "${searchQuery}"` : 'This folder is empty.'}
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
          </>
        )}
      </div>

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

export default MyDrivePage;
