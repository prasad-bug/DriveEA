const express = require('express');
const router = express.Router();
const {
  getTrash,
  restoreFile,
  permanentDeleteFile,
} = require('../controllers/trashController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getTrash);
router.post('/:id/restore', restoreFile);
router.delete('/:id', permanentDeleteFile);

module.exports = router;
