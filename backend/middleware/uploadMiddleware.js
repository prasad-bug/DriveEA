const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

const MAX_FILE_SIZE = (Number(process.env.MAX_FILE_SIZE_MB) || 100) * 1024 * 1024;

const DOCUMENT_MIME_TYPES = new Set([
  'application/pdf',
  'text/plain',
  'text/csv',
  'text/markdown',
  'application/json',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/zip',
  'application/x-zip-compressed',
]);

const IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
]);

const AUDIO_MIME_TYPES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/aac',
  'audio/mp4',
  'audio/x-m4a',
  'audio/ogg',
  'audio/flac',
  'audio/x-flac',
  'audio/webm',
]);

const VIDEO_MIME_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/ogg',
]);

const ALLOWED_MIME_TYPES = new Set([
  ...DOCUMENT_MIME_TYPES,
  ...IMAGE_MIME_TYPES,
  ...AUDIO_MIME_TYPES,
  ...VIDEO_MIME_TYPES,
]);

const detectCategory = (mimeType = '') => {
  if (IMAGE_MIME_TYPES.has(mimeType) || mimeType.startsWith('image/')) return 'image';
  if (AUDIO_MIME_TYPES.has(mimeType) || mimeType.startsWith('audio/')) return 'audio';
  if (VIDEO_MIME_TYPES.has(mimeType) || mimeType.startsWith('video/')) return 'video';
  if (DOCUMENT_MIME_TYPES.has(mimeType) || mimeType.startsWith('text/')) return 'document';
  return 'other';
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const safeExt = path.extname(path.basename(file.originalname)).replace(/[^a-zA-Z0-9.]/g, '');
    const uniqueId = crypto.randomBytes(12).toString('hex');
    cb(null, `${Date.now()}-${uniqueId}${safeExt}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file type: ${file.mimetype}`), false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter,
});

module.exports = { upload, detectCategory };
