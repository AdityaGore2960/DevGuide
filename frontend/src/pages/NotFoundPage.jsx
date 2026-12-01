import { Link } from 'react-router-dom';

// Fallback page shown when a route does not exist
function NotFoundPage() {
  return (
    <div className="card">
      <h1>404 - Page Not Found</h1>
      <p style={{ margin: '12px 0' }}>
        The page you are looking for does not exist.
      </p>
      <Link to="/">Go back to Home</Link>
    </div>
  );
}

export default NotFoundPage;

