const fs = require('fs');
const path = require('path');
const cloudinary = require('cloudinary').v2;

const getProvider = () => (process.env.STORAGE_PROVIDER || 'local').toLowerCase();

if (getProvider() === 'cloudinary') {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const uploadFile = async (localFilePath, originalName) => {
  const provider = getProvider();

  if (provider === 'cloudinary') {
    const result = await cloudinary.uploader.upload(localFilePath, {
      folder: 'driveea_uploads',
      resource_type: 'auto',
      use_filename: true,
    });
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }
    return {
      storageProvider: 'cloudinary',
      storageKey: result.public_id,
      storageUrl: result.secure_url,
    };
  }

  const storedName = path.basename(localFilePath);
  return {
    storageProvider: 'local',
    storageKey: storedName,
    storageUrl: `/uploads/${storedName}`,
  };
};

const deleteFile = async (fileDoc) => {
  if (fileDoc.storageProvider === 'cloudinary') {
    await cloudinary.uploader.destroy(fileDoc.storageKey, { resource_type: 'auto' }).catch(() => {});
    return;
  }

  const uploadsDir = path.resolve(__dirname, '..', 'uploads');
  const safeName = path.basename(fileDoc.storageKey);
  const fullPath = path.resolve(uploadsDir, safeName);

  if (fullPath.startsWith(uploadsDir) && fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

const getLocalFilePath = (fileDoc) => {
  const uploadsDir = path.resolve(__dirname, '..', 'uploads');
  const safeName = path.basename(fileDoc.storageKey);
  const fullPath = path.resolve(uploadsDir, safeName);
  if (!fullPath.startsWith(uploadsDir)) {
    throw new Error('Invalid file path');
  }
  return fullPath;
};

module.exports = {
  uploadFile,
  deleteFile,
  getLocalFilePath,
};
