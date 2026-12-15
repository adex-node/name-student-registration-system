
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './Login.css';

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError('');

    try {
      const response = await api.post('/api/login', {
        email,
        password,
      });

      if (response.data.success && response.data.token) {

        // Save authentication token
        sessionStorage.setItem('token', response.data.token);

        // Save logged-in user information
        sessionStorage.setItem(
          'user',
          JSON.stringify(response.data.user)
        );

        // Navigate to dashboard
        navigate('/dashboard');

      } else {
        setError(response.data.message || 'Login failed');
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Login failed. Please check your connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">

        <div className="login-header">
          <div className="university-logo">DMU</div>
          <h1>Debre Markos University</h1>
          <p>Student Registration System</p>
        </div>

        <div className="login-title">
          <h2>Welcome Back!</h2>
          <p>Please login to continue</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="login-footer">
          © 2026 Debre Markos University
        </p>

      </div>
    </div>
  );
}

export default Login;
