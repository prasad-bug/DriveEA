const Folder = require('../models/Folder');
const File = require('../models/File');

const createFolder = async (req, res, next) => {
  try {
    const { name, parentFolder } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Folder name is required' });
    }

    if (parentFolder) {
      const parent = await Folder.findOne({ _id: parentFolder, owner: req.user._id, isDeleted: false });
      if (!parent) {
        return res.status(404).json({ message: 'Parent folder not found' });
      }
    }

    const folder = await Folder.create({
      name: name.trim(),
      owner: req.user._id,
      parentFolder: parentFolder || null,
    });

    res.status(201).json({ folder });
  } catch (error) {
    next(error);
  }
};

const getFolders = async (req, res, next) => {
  try {
    const { parentFolder } = req.query;
    const query = {
      owner: req.user._id,
      isDeleted: false,
      parentFolder: parentFolder || null,
    };

    const folders = await Folder.find(query).sort({ createdAt: -1 });
    res.status(200).json({ folders });
  } catch (error) {
    next(error);
  }
};

const renameFolder = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Folder name is required' });
    }

    const folder = await Folder.findOne({ _id: req.params.id, owner: req.user._id, isDeleted: false });
    if (!folder) {
      return res.status(404).json({ message: 'Folder not found' });
    }

    folder.name = name.trim();
    await folder.save();

    res.status(200).json({ folder });
  } catch (error) {
    next(error);
  }
};

const deleteFolder = async (req, res, next) => {
  try {
    const folder = await Folder.findOne({ _id: req.params.id, owner: req.user._id, isDeleted: false });
    if (!folder) {
      return res.status(404).json({ message: 'Folder not found' });
    }

    folder.isDeleted = true;
    await folder.save();

    await File.updateMany(
      { folder: folder._id, owner: req.user._id, isDeleted: false },
      { isDeleted: true, deletedAt: new Date() }
    );

    res.status(200).json({ message: 'Folder deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createFolder, getFolders, renameFolder, deleteFolder };
