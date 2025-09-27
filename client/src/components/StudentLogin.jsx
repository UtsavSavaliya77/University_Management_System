import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { LockClosedIcon, EnvelopeIcon } from '@heroicons/react/24/outline';

function StudentLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await axios.post('http://localhost:8000/api/login/', {
        email,
        password
      }, {
        withCredentials: true
      });
      if (response.data.status === 'success' && response.data.user_type === '4') {
        navigate('/student-dashboard');
      } else {
        setError('Invalid credentials or unauthorized access');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md mx-auto">
        <div className="bg-white shadow-2xl rounded-2xl px-10 py-10 flex flex-col items-center border border-gray-200">
          <div className="flex flex-col items-center mb-6">
            <span className="text-5xl mb-2">🎓</span>
            <h2 className="text-3xl font-extrabold text-gray-900 mb-1">Student Portal Login</h2>
            <p className="text-gray-600 text-sm">Sign in to your student account</p>
          </div>
          <form className="w-full space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-center">
                {error}
              </div>
            )}
            <div className="space-y-4">
              <div className="relative">
                <EnvelopeIcon className="h-5 w-5 text-gray-500 absolute left-3 top-3.5 pointer-events-none" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  title="Please enter a valid email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 pr-3 py-2 block w-full border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900 placeholder-gray-400 bg-white"
                  placeholder="Email address"
                />
              </div>
              <div className="relative">
                <LockClosedIcon className="h-5 w-5 text-gray-500 absolute left-3 top-3.5 pointer-events-none" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-3 py-2 block w-full border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900 placeholder-gray-400 bg-white"
                  placeholder="Password"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-lg text-white font-semibold bg-teal-600 hover:bg-teal-700 transition-all shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-60 mt-2"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
            <div className="text-center mt-2">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <Link to="/student-register" className="font-medium text-teal-600 hover:text-teal-700 transition-colors">Register here</Link>
              </p>
              <Link to="/" className="text-sm text-gray-600 hover:text-gray-700 transition-colors mt-2 block">← Back to Home</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default StudentLogin; 