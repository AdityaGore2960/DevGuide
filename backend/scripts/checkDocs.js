const fs = require('fs');
const path = require('path');

const DOC_FILES = [
  'html.json',
  'css.json',
  'javascript.json',
  'react.json',
  'nodejs.json',
  'mongodb.json',
];

// Load all JSON doc files from backend/data/docs/
function loadDocsFromFiles() {
  const docsDir = path.join(__dirname, '..', 'data', 'docs');
  const allDocs = [];

  for (let i = 0; i < DOC_FILES.length; i++) {
    const filePath = path.join(docsDir, DOC_FILES[i]);
    const raw = fs.readFileSync(filePath, 'utf8');
    const items = JSON.parse(raw);
    for (let j = 0; j < items.length; j++) {
      allDocs.push(items[j]);
    }
  }

  return allDocs;
}

// Validate slugs, relatedTopics, summaries, examples, and quiz questions
function checkDocs() {
  const docs = loadDocsFromFiles();
  const problems = [];
  const slugSet = {};

  for (let i = 0; i < docs.length; i++) {
    const doc = docs[i];
    if (!doc.slug) {
      problems.push('Doc at index ' + i + ' is missing a slug');
      continue;
    }
    if (slugSet[doc.slug]) {
      problems.push('Duplicate slug: ' + doc.slug);
    }
    slugSet[doc.slug] = true;
  }

  for (let i = 0; i < docs.length; i++) {
    const doc = docs[i];
    const label = doc.slug || ('index ' + i);

    if (!doc.summary || !doc.summary.trim()) {
      problems.push(label + ': missing summary');
    }

    if (!Array.isArray(doc.examples) || doc.examples.length === 0) {
      problems.push(label + ': missing examples');
    }

    const related = Array.isArray(doc.relatedTopics) ? doc.relatedTopics : [];
    for (let r = 0; r < related.length; r++) {
      if (!slugSet[related[r]]) {
        problems.push(label + ': relatedTopic "' + related[r] + '" does not exist');
      }
    }

    const quiz = Array.isArray(doc.quiz) ? doc.quiz : [];
    for (let q = 0; q < quiz.length; q++) {
      const item = quiz[q];
      const optionsCount = Array.isArray(item.options) ? item.options.length : 0;
      const idx = item.correctIndex;
      if (typeof idx !== 'number' || !Number.isInteger(idx) || idx < 0 || idx >= optionsCount) {
        problems.push(label + ': quiz question ' + (q + 1) + ' has invalid correctIndex (' + idx + ')');
      }
    }
  }

  if (problems.length > 0) {
    console.error('Found ' + problems.length + ' problem(s):');
    for (let p = 0; p < problems.length; p++) {
      console.error('- ' + problems[p]);
    }
    process.exit(1);
  }

  console.log('Checked ' + docs.length + ' docs: 0 problems found.');
}

checkDocs();

