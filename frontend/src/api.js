import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Build Authorization header if a JWT token exists in localStorage
function getAuthHeaders() {
  const token = localStorage.getItem('token');
  if (!token) {
    return {};
  }
  return { Authorization: 'Bearer ' + token };
}

// Check if the backend server is healthy
export async function checkBackendHealth() {
  const response = await axios.get(API_BASE_URL + '/api/health');
  return response.data;
}

// Fetch all documentation categories with doc counts
export async function getCategories() {
  const response = await axios.get(API_BASE_URL + '/api/docs/categories');
  return response.data;
}

// Fetch all docs belonging to a specific category
export async function getDocsByCategory(category) {
  const response = await axios.get(API_BASE_URL + '/api/docs', {
    params: { category: category },
  });
  return response.data;
}

// Fetch a single full doc by its slug
export async function getDocBySlug(slug) {
  const response = await axios.get(API_BASE_URL + '/api/docs/' + slug);
  return response.data;
}

// Search docs by keyword query
export async function searchDocs(query) {
  const response = await axios.get(API_BASE_URL + '/api/docs/search', {
    params: { q: query },
  });
  return response.data;
}

// Register a new user account
export async function registerUser(name, email, password) {
  const response = await axios.post(API_BASE_URL + '/api/auth/register', {
    name: name,
    email: email,
    password: password,
  });
  return response.data;
}

// Log in with email and password
export async function loginUser(email, password) {
  const response = await axios.post(API_BASE_URL + '/api/auth/login', {
    email: email,
    password: password,
  });
  return response.data;
}

// Fetch the currently logged-in user's profile
export async function getMe() {
  const response = await axios.get(API_BASE_URL + '/api/auth/me', {
    headers: getAuthHeaders(),
  });
  return response.data;
}

// Fetch all docs without a category filter
export async function getAllDocs() {
  const response = await axios.get(API_BASE_URL + '/api/docs');
  return response.data;
}

// Create a new doc (admin only)
export async function createDoc(docData) {
  const response = await axios.post(API_BASE_URL + '/api/docs', docData, {
    headers: getAuthHeaders(),
  });
  return response.data;
}

// Update an existing doc by ID (admin only)
export async function updateDoc(id, docData) {
  const response = await axios.put(API_BASE_URL + '/api/docs/' + id, docData, {
    headers: getAuthHeaders(),
  });
  return response.data;
}

// Delete a doc by ID (admin only)
export async function deleteDoc(id) {
  const response = await axios.delete(API_BASE_URL + '/api/docs/' + id, {
    headers: getAuthHeaders(),
  });
  return response.data;
}

// Send a chat message and optional current topic to the AI assistant
export async function sendChat(message, topic) {
  const response = await axios.post(
    API_BASE_URL + '/api/chat',
    { message: message, topic: topic },
    { headers: getAuthHeaders() }
  );
  return response.data;
}

// Fetch all bookmarked docs for the logged-in user
export async function getBookmarks() {
  const response = await axios.get(API_BASE_URL + '/api/bookmarks', {
    headers: getAuthHeaders(),
  });
  return response.data;
}

// Toggle bookmark status for a doc
export async function toggleBookmark(docId) {
  const response = await axios.post(
    API_BASE_URL + '/api/bookmarks/' + docId,
    {},
    { headers: getAuthHeaders() }
  );
  return response.data;
}

// Fetch the latest 20 saved chats for the logged-in user
export async function getChatHistory() {
  const response = await axios.get(API_BASE_URL + '/api/chat/history', {
    headers: getAuthHeaders(),
  });
  return response.data;
}

// Delete all saved chats for the logged-in user
export async function clearChatHistory() {
  const response = await axios.delete(API_BASE_URL + '/api/chat/history', {
    headers: getAuthHeaders(),
  });
  return response.data;
}

// Fetch helpfulness counts and current user's vote for a doc
export async function getFeedback(docId) {
  const response = await axios.get(API_BASE_URL + '/api/feedback/' + docId, {
    headers: getAuthHeaders(),
  });
  return response.data;
}

// Submit or update helpfulness feedback for a doc
export async function sendFeedback(docId, helpful, comment) {
  const response = await axios.post(
    API_BASE_URL + '/api/feedback/' + docId,
    { helpful: helpful, comment: comment || '' },
    { headers: getAuthHeaders() }
  );
  return response.data;
}

// Toggle completed status for a doc
export async function toggleCompleted(docId) {
  const response = await axios.post(
    API_BASE_URL + '/api/progress/' + docId,
    {},
    { headers: getAuthHeaders() }
  );
  return response.data;
}

// Fetch the logged-in user's completion progress
export async function getProgress() {
  const response = await axios.get(API_BASE_URL + '/api/progress', {
    headers: getAuthHeaders(),
  });
  return response.data;
}
