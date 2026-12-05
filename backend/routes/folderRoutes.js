const express = require('express');
const router = express.Router();
const {
  createFolder,
  getFolders,
  renameFolder,
  deleteFolder,
} = require('../controllers/folderController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', createFolder);
router.get('/', getFolders);
router.patch('/:id', renameFolder);
router.delete('/:id', deleteFolder);

module.exports = router;
