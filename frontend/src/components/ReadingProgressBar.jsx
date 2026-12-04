import { useState, useEffect } from 'react';
import './ReadingProgressBar.css';

// Thin fixed progress bar at the top of the viewport showing scroll progress
function ReadingProgressBar() {
  const [progress, setProgress] = useState(0);

  // Update scroll percentage on window scroll
  useEffect(function () {
    function handleScroll() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      const percent = Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100)));
      setProgress(percent);
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return function () {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div className="reading-progress-bar" aria-hidden="true">
      <div className="reading-progress-fill" style={{ width: progress + '%' }} />
    </div>
  );
}

export default ReadingProgressBar;

