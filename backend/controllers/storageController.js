const File = require('../models/File');

const getStorageUsage = async (req, res, next) => {
  try {
    const result = await File.aggregate([
      { $match: { owner: req.user._id, isDeleted: false } },
      {
        $group: {
          _id: null,
          totalBytes: { $sum: '$size' },
          fileCount: { $sum: 1 },
        },
      },
    ]);

    const usedBytes = result.length > 0 ? result[0].totalBytes : 0;
    const fileCount = result.length > 0 ? result[0].fileCount : 0;
    const quotaBytes = req.user.storageQuota || 500 * 1024 * 1024;
    const availableBytes = Math.max(0, quotaBytes - usedBytes);
    const usedPercentage = quotaBytes > 0 ? Math.min(100, Number(((usedBytes / quotaBytes) * 100).toFixed(2))) : 0;

    res.status(200).json({
      usedBytes,
      quotaBytes,
      availableBytes,
      usedPercentage,
      fileCount,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStorageUsage };
