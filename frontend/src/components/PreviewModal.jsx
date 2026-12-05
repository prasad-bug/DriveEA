
import { useState } from 'react';
import { X, Download, ZoomIn, ZoomOut, FileText } from 'lucide-react';
import AudioPlayer from './AudioPlayer';
import VideoPlayer from './VideoPlayer';
import { formatBytes, formatDate } from '../utils/formatters';
import { API_BASE_URL } from '../services/api';

const PreviewModal = ({ file, onClose, onDownload }) => {
  const [zoom, setZoom] = useState(1);

  if (!file) return null;

  const token = localStorage.getItem('driveea_token');
  const baseUrl = API_BASE_URL;
  const streamUrl = `${baseUrl}/files/${file._id}/stream?token=${encodeURIComponent(token || '')}`;

  const isImage = file.category === 'image' || file.mimeType?.startsWith('image/');
  const isAudio = file.category === 'audio' || file.mimeType?.startsWith('audio/');
  const isVideo = file.category === 'video' || file.mimeType?.startsWith('video/');
  const isPdf = file.mimeType === 'application/pdf';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 max-w-4xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-gray-900 truncate">{file.originalName}</h3>
            <p className="text-xs text-gray-500">
              {formatBytes(file.size)} • {formatDate(file.createdAt)} • {file.mimeType}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isImage && (
              <>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.5, z + 0.25))}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => onDownload(file)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-700 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-auto flex-1 flex items-center justify-center bg-gray-50">
          {isImage && (
            <img
              src={streamUrl}
              alt={file.originalName}
              style={{ transform: `scale(${zoom})`, transition: 'transform 0.2s ease' }}
              className="max-h-[65vh] object-contain rounded-lg shadow-sm"
            />
          )}

          {isAudio && (
            <div className="w-full max-w-lg">
              <AudioPlayer src={streamUrl} file={file} />
            </div>
          )}

          {isVideo && (
            <div className="w-full">
              <VideoPlayer src={streamUrl} />
            </div>
          )}

          {isPdf && (
            <iframe
              src={streamUrl}
              title={file.originalName}
              className="w-full h-[65vh] rounded-xl border border-gray-200 bg-white"
            />
          )}

          {!isImage && !isAudio && !isVideo && !isPdf && (
            <div className="text-center py-12 space-y-3">
              <FileText className="w-12 h-12 text-gray-300 mx-auto" />
              <p className="text-sm text-gray-600">Preview is not available for this file type.</p>
              <button
                type="button"
                onClick={() => onDownload(file)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download File
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PreviewModal;
