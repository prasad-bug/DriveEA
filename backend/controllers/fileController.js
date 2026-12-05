const fs = require('fs');
const File = require('../models/File');
const Folder = require('../models/Folder');
const storageService = require('../services/storageService');
const { detectCategory } = require('../middleware/uploadMiddleware');

const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select a file to upload' });
    }

    const { folderId } = req.body;
    let folder = null;

    if (folderId) {
      folder = await Folder.findOne({ _id: folderId, owner: req.user._id, isDeleted: false });
      if (!folder) {
        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        return res.status(404).json({ message: 'Target folder not found' });
      }
    }

    const usageAgg = await File.aggregate([
      { $match: { owner: req.user._id } },
      { $group: { _id: null, totalBytes: { $sum: '$size' } } },
    ]);
    const currentUsed = usageAgg.length > 0 ? usageAgg[0].totalBytes : 0;
    const quota = req.user.storageQuota || 500 * 1024 * 1024;

    if (currentUsed + req.file.size > quota) {
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Storage quota exceeded' });
    }

    const storageResult = await storageService.uploadFile(req.file.path, req.file.originalname);

    const fileDoc = await File.create({
      originalName: req.file.originalname,
      storedName: req.file.filename,
      size: req.file.size,
      mimeType: req.file.mimetype,
      category: detectCategory(req.file.mimetype),
      storageProvider: storageResult.storageProvider,
      storageKey: storageResult.storageKey,
      storageUrl: storageResult.storageUrl,
      owner: req.user._id,
      folder: folder ? folder._id : null,
    });

    res.status(201).json({ file: fileDoc });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
};

const getFiles = async (req, res, next) => {
  try {
    const { folderId, recent, category, starred, sortBy, order } = req.query;
    const query = { owner: req.user._id, isDeleted: false };

    const sortDir = order === 'asc' ? 1 : -1;
    let sortObj = { createdAt: sortDir };
    if (sortBy === 'name') sortObj = { originalName: order === 'desc' ? -1 : 1 };
    else if (sortBy === 'size') sortObj = { size: sortDir };

    if (recent === 'true') {
      const files = await File.find(query).sort(sortObj).limit(12);
      return res.status(200).json({ files });
    }

    if (category && category !== 'all') {
      query.category = category;
    } else if (starred === 'true') {
      query.isStarred = true;
    } else if (folderId !== 'all') {
      query.folder = folderId || null;
    }

    const files = await File.find(query).sort(sortObj);
    res.status(200).json({ files });
  } catch (error) {
    next(error);
  }
};

const getFileById = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id, isDeleted: false });
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }
    res.status(200).json({ file });
  } catch (error) {
    next(error);
  }
};

const downloadFile = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id, isDeleted: false });
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (file.storageProvider === 'cloudinary' && file.storageUrl) {
      return res.redirect(file.storageUrl);
    }

    const filePath = storageService.getLocalFilePath(file);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File missing from storage' });
    }

    res.download(filePath, file.originalName);
  } catch (error) {
    next(error);
  }
};

const softDeleteFile = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id, isDeleted: false });
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    file.isDeleted = true;
    file.deletedAt = new Date();
    await file.save();

    res.status(200).json({ message: 'File moved to Trash' });
  } catch (error) {
    next(error);
  }
};

const searchFiles = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) {
      return res.status(200).json({ files: [] });
    }

    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const files = await File.find({
      owner: req.user._id,
      isDeleted: false,
      $or: [
        { originalName: { $regex: escaped, $options: 'i' } },
        { category: { $regex: escaped, $options: 'i' } },
      ],
    }).sort({ createdAt: -1 });

    res.status(200).json({ files });
  } catch (error) {
    next(error);
  }
};

const shareFile = async (req, res, next) => {
  try {
    const { email } = req.body;
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id, isDeleted: false });
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (email && email.trim()) {
      const normalized = email.trim().toLowerCase();
      const alreadyShared = file.sharedWith.some((s) => s.email === normalized);
      if (!alreadyShared) {
        file.sharedWith.push({ email: normalized });
      }
      file.isShared = true;
    } else {
      file.isShared = !file.isShared;
    }

    await file.save();
    res.status(200).json({ file });
  } catch (error) {
    next(error);
  }
};

const getSharedFiles = async (req, res, next) => {
  try {
    const files = await File.find({
      owner: req.user._id,
      isDeleted: false,
      isShared: true,
    }).sort({ updatedAt: -1 });

    res.status(200).json({ files });
  } catch (error) {
    next(error);
  }
};

const streamFile = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id, isDeleted: false });
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (file.storageProvider === 'cloudinary' && file.storageUrl) {
      return res.redirect(file.storageUrl);
    }

    const filePath = storageService.getLocalFilePath(file);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File missing from storage' });
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

      if (start >= fileSize || end >= fileSize) {
        res.status(416).set({ 'Content-Range': `bytes */${fileSize}` });
        return res.end();
      }

      const chunkSize = end - start + 1;
      const stream = fs.createReadStream(filePath, { start, end });
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': file.mimeType,
      });
      stream.pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': file.mimeType,
        'Accept-Ranges': 'bytes',
      });
      fs.createReadStream(filePath).pipe(res);
    }
  } catch (error) {
    next(error);
  }
};

const renameFile = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'File name is required' });
    }
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id, isDeleted: false });
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }
    file.originalName = name.trim();
    await file.save();
    res.status(200).json({ file });
  } catch (error) {
    next(error);
  }
};

const moveFile = async (req, res, next) => {
  try {
    const { folderId } = req.body;
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id, isDeleted: false });
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }
    if (folderId) {
      const folder = await Folder.findOne({ _id: folderId, owner: req.user._id, isDeleted: false });
      if (!folder) {
        return res.status(404).json({ message: 'Target folder not found' });
      }
    }
    file.folder = folderId || null;
    await file.save();
    res.status(200).json({ file });
  } catch (error) {
    next(error);
  }
};

const toggleStar = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id, isDeleted: false });
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }
    file.isStarred = !file.isStarred;
    await file.save();
    res.status(200).json({ file });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
