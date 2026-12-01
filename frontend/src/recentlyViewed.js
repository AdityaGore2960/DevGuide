const STORAGE_KEY = 'devguide_recent';

// Read the recently viewed docs list from localStorage
export function getRecentlyViewed() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

// Add a doc to the front of recently viewed (max 5 items)
export function addRecentlyViewed(doc) {
  if (!doc || !doc.slug || !doc.title) {
    return;
  }

  const current = getRecentlyViewed();
  const filtered = current.filter(function (item) {
    return item.slug !== doc.slug;
  });

  const updated = [
    { slug: doc.slug, title: doc.title, category: doc.category || '' },
    ...filtered,
  ].slice(0, 5);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

// Remove all recently viewed docs from localStorage
export function clearRecentlyViewed() {
  localStorage.removeItem(STORAGE_KEY);
}

