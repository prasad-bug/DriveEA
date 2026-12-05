import { useState, useRef } from 'react';
import { UploadCloud, X, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { formatBytes } from '../utils/formatters';
import api from '../services/api';

const UploadModal = ({ isOpen, onClose, folderId = null, onUploadComplete }) => {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState([]);
  const inputRef = useRef(null);

  if (!isOpen) return null;

  const handleFiles = (fileList) => {
    const arr = Array.from(fileList);
    setSelectedFiles((prev) => [...prev, ...arr]);
    setResults([]);
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUploadAll = async () => {
    if (selectedFiles.length === 0) return;
    setUploading(true);
    setProgress(0);
    const uploadResults = [];

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      const formData = new FormData();
      formData.append('file', file);
      if (folderId) formData.append('folderId', folderId);

      try {
        await api.post('/files/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (evt) => {
            if (evt.total) {
              const filePct = Math.round((evt.loaded * 100) / evt.total);
              const overall = Math.round(((i + filePct / 100) / selectedFiles.length) * 100);
              setProgress(overall);
            }
          },
        });
        uploadResults.push({ name: file.name, status: 'success' });
      } catch (err) {
        uploadResults.push({
          name: file.name,
          status: 'error',
          message: err.response?.data?.message || 'Upload failed',
        });
      }
    }

    setResults(uploadResults);
    setUploading(false);
    setProgress(100);
    setSelectedFiles([]);
    if (onUploadComplete) onUploadComplete();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 max-w-lg w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Upload Files</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
          }}
          className={`border-2 border-dashed rounded-2xl p-8 text-center transition ${
            isDragging ? 'border-orange-500 bg-orange-50/50' : 'border-gray-200 hover:border-orange-300'
          }`}
        >
          <UploadCloud className="w-10 h-10 text-orange-500 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-800 mb-1">
            Drag & drop files here, or{' '}
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="text-orange-600 font-semibold hover:underline cursor-pointer"
            >
              browse
            </button>
          </p>
          <p className="text-xs text-gray-500">
            Supports Documents, Images, Audio (MP3, WAV, AAC, M4A, OGG) & Video (MP4, WEBM, MOV)
          </p>
          <input
            ref={inputRef}
            type="file"
            multiple
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
          />
        </div>

        {selectedFiles.length > 0 && (
          <div className="mt-4 max-h-40 overflow-y-auto space-y-2">
            {selectedFiles.map((file, idx) => (
              <div
                key={`${file.name}-${idx}`}
                className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-xl text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-orange-600 shrink-0" />
                  <span className="font-medium text-gray-800 truncate">{file.name}</span>
                  <span className="text-gray-400 shrink-0">({formatBytes(file.size)})</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(idx)}
                  className="text-gray-400 hover:text-red-600 cursor-pointer ml-2"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {uploading && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-gray-600 mb-1">
              <span>Uploading...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-600 to-orange-500 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {results.length > 0 && (
          <div className="mt-4 space-y-1.5 max-h-32 overflow-y-auto">
            {results.map((r, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                {r.status === 'success' ? (
                  <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                )}
                <span className="truncate text-gray-700">
                  {r.name} {r.message ? `- ${r.message}` : ''}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            disabled={uploading || selectedFiles.length === 0}
            onClick={handleUploadAll}
            className="px-5 py-2 text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 rounded-xl shadow-sm cursor-pointer disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : `Upload (${selectedFiles.length})`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadModal;
