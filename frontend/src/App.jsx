import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { getMe } from './api';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage';
import DocPage from './pages/DocPage';
import SearchPage from './pages/SearchPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminPage from './pages/AdminPage';
import DocFormPage from './pages/DocFormPage';
import BookmarksPage from './pages/BookmarksPage';
import ProgressPage from './pages/ProgressPage';
import NotFoundPage from './pages/NotFoundPage';
import ChatWidget from './components/ChatWidget';

// Root application component with routing, auth state, and responsive layout
function App() {
  const [user, setUser] = useState(null);

  // Restore saved user from localStorage and verify token on initial load
  useEffect(function () {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    if (savedUser && savedToken) {
      try {
        setUser(JSON.parse(savedUser));
        getMe().then(function (freshUser) {
          setUser(freshUser);
          localStorage.setItem('user', JSON.stringify(freshUser));
        }).catch(function (err) {
          if (err.response && err.response.status === 401) {
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            setUser(null);
          }
        });
      } catch (err) {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
  }, []);

  // Save user and token to localStorage and state after login or register
  function handleLogin(userData, token) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  }

  // Clear user and token from localStorage and state on logout
  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Header user={user} onLogout={handleLogout} />
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/category/:name" element={<CategoryPage user={user} />} />
            <Route path="/docs/:slug" element={<DocPage user={user} />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/bookmarks" element={<BookmarksPage user={user} />} />
            <Route path="/progress" element={<ProgressPage user={user} />} />
            <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
            <Route path="/register" element={<RegisterPage onLogin={handleLogin} />} />
            <Route path="/admin" element={<AdminPage user={user} />} />
            <Route path="/admin/new" element={<DocFormPage user={user} />} />
            <Route path="/admin/edit/:slug" element={<DocFormPage user={user} />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </div>
      <ChatWidget user={user} />
    </BrowserRouter>
  );
}

export default App;
