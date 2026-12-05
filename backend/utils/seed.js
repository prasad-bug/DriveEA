require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const User = require('../models/User');
const Folder = require('../models/Folder');
const File = require('../models/File');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    const testEmail = 'testuser@driveea.com';
    let user = await User.findOne({ email: testEmail });

    if (!user) {
      user = await User.create({
        name: 'DriveEA Test User',
        email: testEmail,
        password: 'Password123!',
      });
      console.log(`Created test user: ${testEmail} / Password123!`);
    } else {
      console.log(`Test user already exists: ${testEmail}`);
    }

    const existingFolders = await Folder.countDocuments({ owner: user._id });
    if (existingFolders === 0) {
      await Folder.create([
        { name: 'College Notes', owner: user._id },
        { name: 'Project Reports', owner: user._id },
      ]);
      console.log('Created sample folders.');
    }

    const existingFiles = await File.countDocuments({ owner: user._id });
    if (existingFiles === 0) {
      const uploadsDir = path.join(__dirname, '..', 'uploads');
      if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

      const sampleFiles = [
        { name: 'Software_Testing_Notes.txt', content: 'DriveEA Software Testing Practical Notes - Selenium, Cypress, JMeter.' },
        { name: 'Project_Synopsis.txt', content: 'DriveEA Full-Stack Cloud Storage Platform Synopsis.' },
      ];

      for (const item of sampleFiles) {
        const storedName = `seed-${Date.now()}-${item.name}`;
        const filePath = path.join(uploadsDir, storedName);
        fs.writeFileSync(filePath, item.content, 'utf8');

        await File.create({
          originalName: item.name,
          storedName,
          size: Buffer.byteLength(item.content, 'utf8'),
          mimeType: 'text/plain',
          storageProvider: 'local',
          storageKey: storedName,
          storageUrl: `/uploads/${storedName}`,
          owner: user._id,
        });
      }
      console.log('Created sample files.');
    }

    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();
