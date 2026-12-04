// Convert heading text into a URL-friendly anchor ID
export function makeId(text) {
  return (text || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

// Extract ## and ### headings from Markdown, skipping fenced code blocks
export function getHeadings(markdownText) {
  const lines = (markdownText || '').split('\n');
  const headings = [];
  let inCodeBlock = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) {
      continue;
    }

    if (line.startsWith('## ')) {
      const text = line.slice(3).trim();
      headings.push({ level: 2, text: text, id: makeId(text) });
    } else if (line.startsWith('### ')) {
      const text = line.slice(4).trim();
      headings.push({ level: 3, text: text, id: makeId(text) });
    }
  }

  return headings;
}

