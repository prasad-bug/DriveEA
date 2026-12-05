const File = require('../models/File');
const storageService = require('../services/storageService');

const getTrash = async (req, res, next) => {
  try {
    const files = await File.find({ owner: req.user._id, isDeleted: true }).sort({ deletedAt: -1 });
    res.status(200).json({ files });
  } catch (error) {
    next(error);
  }
};

const restoreFile = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id, isDeleted: true });
    if (!file) {
      return res.status(404).json({ message: 'File not found in trash' });
    }

    file.isDeleted = false;
    file.deletedAt = null;
    await file.save();

    res.status(200).json({ message: 'File restored successfully', file });
  } catch (error) {
    next(error);
  }
};

const permanentDeleteFile = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id, isDeleted: true });
    if (!file) {
      return res.status(404).json({ message: 'File not found in trash' });
    }

    await storageService.deleteFile(file);
    await File.deleteOne({ _id: file._id });

    res.status(200).json({ message: 'File permanently deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTrash, restoreFile, permanentDeleteFile };
