const express = require('express');
const router = express.Router();
const {
  uploadFile,
  getFiles,
  getFileById,
  downloadFile,
  streamFile,
  softDeleteFile,
  searchFiles,
  shareFile,
  getSharedFiles,
  renameFile,
  moveFile,
  toggleStar,
} = require('../controllers/fileController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

router.use(protect);

router.post('/upload', upload.single('file'), uploadFile);
router.get('/search', searchFiles);
router.get('/shared', getSharedFiles);
router.get('/', getFiles);
router.get('/:id', getFileById);
router.get('/:id/download', downloadFile);
router.get('/:id/stream', streamFile);
router.post('/:id/share', shareFile);
router.patch('/:id/star', toggleStar);
router.patch('/:id/move', moveFile);
router.patch('/:id', renameFile);
router.delete('/:id', softDeleteFile);

module.exports = router;
