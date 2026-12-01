import { useState, useEffect } from 'react';
import './ThemeToggle.css';

// Button that toggles between light and dark theme and persists to localStorage
function ThemeToggle() {
  const [theme, setTheme] = useState('light');

  // Load saved theme or system preference on initial mount
  useEffect(function () {
    const saved = localStorage.getItem('theme');
    let initialTheme = saved;
    if (!initialTheme) {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      initialTheme = prefersDark ? 'dark' : 'light';
    }
    setTheme(initialTheme);
    document.documentElement.setAttribute('data-theme', initialTheme);
  }, []);

  // Flip theme between light and dark and save the preference
  function handleToggleTheme() {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('theme', nextTheme);
  }

  return (
    <button
      type="button"
      className="theme-toggle-btn"
      onClick={handleToggleTheme}
      aria-label="Toggle dark mode"
      title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
    >
      {theme === 'light' ? '🌙' : '☀️'}
    </button>
  );
}

export default ThemeToggle;

