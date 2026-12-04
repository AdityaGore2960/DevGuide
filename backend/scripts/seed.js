const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Doc = require('../models/Doc');

dotenv.config();

const DOC_FILES = [
  'html.json',
  'css.json',
  'javascript.json',
  'react.json',
  'nodejs.json',
  'mongodb.json',
];

// Estimate read time in minutes (~200 words per minute, minimum 1)
function calculateReadTime(content) {
  const words = (content || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

// Read all category JSON files from backend/data/docs/
function loadAllDocs() {
  const docsDir = path.join(__dirname, '..', 'data', 'docs');
  const allDocs = [];

  for (let i = 0; i < DOC_FILES.length; i++) {
    const filePath = path.join(docsDir, DOC_FILES[i]);
    const raw = fs.readFileSync(filePath, 'utf8');
    const items = JSON.parse(raw);
    for (let j = 0; j < items.length; j++) {
      const item = items[j];
      item.readTimeMinutes = calculateReadTime(item.content);
      allDocs.push(item);
    }
  }

  return allDocs;
}

// Connect to MongoDB, clear existing docs, and insert all JSON docs
async function seedDatabase() {
  try {
    const allDocs = loadAllDocs();
    await connectDB();

    await Doc.deleteMany({});
    console.log('Cleared existing docs');

    const inserted = await Doc.insertMany(allDocs);
    console.log('Inserted ' + inserted.length + ' docs');

    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
}

seedDatabase();
