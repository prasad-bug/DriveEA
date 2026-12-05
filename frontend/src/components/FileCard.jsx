
import { FileText, Image, Film, Music, File, Download, Trash2, Share2, Eye, Star, Play } from 'lucide-react';
import { formatBytes, formatDate } from '../utils/formatters';
import { API_BASE_URL } from '../services/api';

const getFileIcon = (mimeType = '') => {
  if (mimeType.startsWith('image/')) return <Image className="w-6 h-6 text-rose-500" />;
  if (mimeType.startsWith('video/')) return <Film className="w-6 h-6 text-red-500" />;
  if (mimeType.startsWith('audio/')) return <Music className="w-6 h-6 text-amber-500" />;
  if (mimeType.includes('pdf') || mimeType.includes('text') || mimeType.includes('document')) {
    return <FileText className="w-6 h-6 text-orange-600" />;
  }
  return <File className="w-6 h-6 text-stone-500" />;
};

const FileCard = ({ file, viewMode = 'grid', onPreview, onDownload, onDelete, onShare, onStar }) => {
  const token = localStorage.getItem('driveea_token');
  const baseUrl = API_BASE_URL;
  const isImage = file.category === 'image' || file.mimeType?.startsWith('image/');
  const isVideo = file.category === 'video' || file.mimeType?.startsWith('video/');
  const isAudio = file.category === 'audio' || file.mimeType?.startsWith('audio/');
  const thumbUrl = isImage ? `${baseUrl}/files/${file._id}/stream?token=${encodeURIComponent(token || '')}` : null;

  if (viewMode === 'list') {
    return (
      <div
        data-testid="file-item"
        data-filename={file.originalName}
        className="flex items-center justify-between px-4 py-3 bg-white border border-stone-200/70 rounded-2xl hover:shadow-sm hover:border-orange-200 transition group"
      >
        <div
          onClick={() => onPreview && onPreview(file)}
          className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-orange-50/80 flex items-center justify-center shrink-0 overflow-hidden">
            {thumbUrl ? (
              <img src={thumbUrl} alt={file.originalName} loading="lazy" className="w-full h-full object-cover" />
            ) : (
              getFileIcon(file.mimeType)
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-stone-900 truncate" title={file.originalName}>
              {file.originalName}
            </p>
            <p className="text-xs text-stone-500">
              {formatBytes(file.size)} • {formatDate(file.createdAt)} • <span className="capitalize">{file.category || 'file'}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {onPreview && (
            <button
              type="button"
              data-testid="preview-file-btn"
              onClick={() => onPreview(file)}
              title="Preview"
              className="p-2 text-stone-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition cursor-pointer"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
          {onStar && (
            <button
              type="button"
              data-testid="star-file-btn"
              onClick={() => onStar(file)}
              title={file.isStarred ? 'Unstar' : 'Star'}
              className={`p-2 rounded-lg transition cursor-pointer ${file.isStarred ? 'text-amber-500 bg-amber-50' : 'text-stone-400 hover:text-amber-500 hover:bg-amber-50'}`}
            >
              <Star className={`w-4 h-4 ${file.isStarred ? 'fill-amber-500' : ''}`} />
            </button>
          )}
          {onShare && (
            <button
              type="button"
              data-testid="share-file-btn"
              onClick={() => onShare(file)}
              title={file.isShared ? 'Shared' : 'Share'}
              className={`p-2 rounded-lg transition cursor-pointer ${file.isShared ? 'text-orange-600 bg-orange-50' : 'text-stone-400 hover:text-orange-600 hover:bg-orange-50'}`}
            >
              <Share2 className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            data-testid="download-file-btn"
            onClick={() => onDownload(file)}
            title="Download"
            className="p-2 text-stone-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            type="button"
            data-testid="delete-file-btn"
            onClick={() => onDelete(file)}
            title="Delete"
            className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="file-item"
      data-filename={file.originalName}
      className="bg-white rounded-2xl border border-stone-200/70 overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 hover:border-orange-300 transition flex flex-col justify-between group"
    >
      {/* Visual Media Cover for Image / Video / Audio */}
      {isImage && thumbUrl ? (
        <div
          onClick={() => onPreview && onPreview(file)}
          className="h-36 bg-stone-100 overflow-hidden cursor-pointer relative"
        >
          <img
            src={thumbUrl}
            alt={file.originalName}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
        </div>
      ) : isVideo ? (
        <div
          onClick={() => onPreview && onPreview(file)}
          className="h-36 bg-gradient-to-br from-stone-900 via-stone-800 to-orange-950 flex items-center justify-center cursor-pointer relative"
        >
          <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center text-white group-hover:scale-110 group-hover:bg-orange-500 transition">
            <Play className="w-5 h-5 fill-white ml-0.5" />
          </div>
          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/60 text-white text-[10px] font-medium">
            VIDEO
          </span>
        </div>
      ) : isAudio ? (
        <div
          onClick={() => onPreview && onPreview(file)}
          className="h-24 bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center gap-1.5 cursor-pointer px-4"
        >
          <Music className="w-6 h-6 text-orange-600 mr-2 shrink-0" />
          {[35, 65, 45, 80, 55, 90, 40, 70, 50, 60].map((h, idx) => (
            <div
              key={idx}
              className="w-1.5 rounded-full bg-gradient-to-t from-orange-500 to-rose-400 opacity-75 group-hover:opacity-100 transition"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      ) : null}

      <div className="p-4 flex flex-col justify-between flex-1">
        <div className="flex items-start justify-between gap-2 mb-3">
          {!isImage && !isVideo && !isAudio && (
            <div
              onClick={() => onPreview && onPreview(file)}
              className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center shrink-0 cursor-pointer"
            >
              {getFileIcon(file.mimeType)}
            </div>
          )}
          <div className="flex items-center gap-0.5 ml-auto">
            {onPreview && (
              <button
                type="button"
                data-testid="preview-file-btn"
                onClick={() => onPreview(file)}
                title="Preview"
                className="p-1.5 text-stone-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition cursor-pointer"
              >
                <Eye className="w-4 h-4" />
              </button>
            )}
            {onStar && (
              <button
                type="button"
                data-testid="star-file-btn"
                onClick={() => onStar(file)}
                title={file.isStarred ? 'Unstar' : 'Star'}
                className={`p-1.5 rounded-lg transition cursor-pointer ${file.isStarred ? 'text-amber-500 bg-amber-50' : 'text-stone-400 hover:text-amber-500 hover:bg-amber-50'}`}
              >
                <Star className={`w-4 h-4 ${file.isStarred ? 'fill-amber-500' : ''}`} />
              </button>
            )}
            {onShare && (
              <button
                type="button"
                data-testid="share-file-btn"
                onClick={() => onShare(file)}
                title={file.isShared ? 'Shared' : 'Share'}
                className={`p-1.5 rounded-lg transition cursor-pointer ${file.isShared ? 'text-orange-600 bg-orange-50' : 'text-stone-400 hover:text-orange-600 hover:bg-orange-50'}`}
              >
                <Share2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              data-testid="download-file-btn"
              onClick={() => onDownload(file)}
              title="Download"
              className="p-1.5 text-stone-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              type="button"
              data-testid="delete-file-btn"
              onClick={() => onDelete(file)}
              title="Delete"
              className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div onClick={() => onPreview && onPreview(file)} className="cursor-pointer">
          <p className="text-sm font-semibold text-stone-900 truncate mb-1" title={file.originalName}>
            {file.originalName}
          </p>
          <p className="text-xs text-stone-500">
            {formatBytes(file.size)} • {formatDate(file.createdAt)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default FileCard;
