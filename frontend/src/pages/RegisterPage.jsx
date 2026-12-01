import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../api';

// Registration page for creating a new user account
function RegisterPage({ onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Submit registration form and save token + user on success
  async function handleRegisterSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await registerUser(name, email, password);
      onLogin(data.user, data.token);
      navigate('/');
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card auth-card">
      <h1>Register</h1>
      <form onSubmit={handleRegisterSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="register-name">Name</label>
          <input
            id="register-name"
            type="text"
            className="form-input"
            value={name}
            onChange={function (e) { setName(e.target.value); }}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="register-email">Email</label>
          <input
            id="register-email"
            type="email"
            className="form-input"
            value={email}
            onChange={function (e) { setEmail(e.target.value); }}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="register-password">Password</label>
          <input
            id="register-password"
            type="password"
            className="form-input"
            value={password}
            onChange={function (e) { setPassword(e.target.value); }}
            required
          />
        </div>

        {error && <p className="error-text">{error}</p>}

        <button
          type="submit"
          className="btn"
          disabled={loading}
          style={{ marginTop: '16px' }}
        >
          {loading ? 'Creating account...' : 'Register'}
        </button>
      </form>

      <p style={{ marginTop: '16px', fontSize: '16px' }}>
        Already have an account? <Link to="/login">Login here</Link>
      </p>
    </div>
  );
}

export default RegisterPage;

