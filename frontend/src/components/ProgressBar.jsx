import './ProgressBar.css';

// Simple progress bar showing completed vs total count
function ProgressBar({ completed, total }) {
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="progress-wrap">
      <div className="progress-track">
        <div className="progress-fill" style={{ width: percent + '%' }} />
      </div>
      <p className="progress-text">
        {completed} of {total} done
      </p>
    </div>
  );
}

export default ProgressBar;

