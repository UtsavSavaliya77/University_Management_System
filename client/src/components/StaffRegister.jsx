import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { UserGroupIcon, EnvelopeIcon, LockClosedIcon, UserIcon, HomeIcon } from '@heroicons/react/24/outline';

function StaffRegister() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    first_name: '',
    last_name: '',
    address: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }
    try {
      const response = await axios.post('/api/public_register_staff/', {
        email: formData.email,
        password: formData.password,
        first_name: formData.first_name,
        last_name: formData.last_name,
        address: formData.address
      }, {
        withCredentials: true
      });
      if (response.data.status === 'success') {
        // Show success message instead of redirecting
        setError(''); // Clear any previous errors
        // You could add a success state here to show a success message
        alert('Registration submitted successfully! Please wait for HOD approval. You will be able to login once your account is approved.');
        navigate('/staff-login');
      } else {
        setError(response.data.message || 'Registration failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-2xl mx-auto">
        <div className="bg-white shadow-2xl rounded-2xl px-10 py-10 flex flex-col items-center border border-gray-200">
          <div className="flex flex-col items-center mb-6">
            <span className="text-5xl mb-2">🧑‍🏫</span>
            <h2 className="text-3xl font-extrabold text-gray-900 mb-1">Staff Registration</h2>
            <p className="text-gray-600 text-sm">Create your staff account</p>
          </div>
          <form className="w-full" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6 text-center">
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="relative">
                <EnvelopeIcon className="h-5 w-5 text-gray-500 absolute left-3 top-3.5 pointer-events-none" />
                <input id="email" name="email" type="email" required pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}" title="Please enter a valid email address" value={formData.email} onChange={handleChange} className="pl-10 pr-3 py-2 block w-full border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 text-gray-900 placeholder-gray-400 bg-white" placeholder="Email address *" />
              </div>
              <div className="relative">
                <UserIcon className="h-5 w-5 text-gray-500 absolute left-3 top-3.5 pointer-events-none" />
                <input id="first_name" name="first_name" type="text" required pattern="[A-Za-z\s]+" title="Please enter only alphabets and spaces" minLength="2" value={formData.first_name} onChange={handleChange} className="pl-10 pr-3 py-2 block w-full border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 text-gray-900 placeholder-gray-400 bg-white" placeholder="First Name *" />
              </div>
              <div className="relative">
                <UserIcon className="h-5 w-5 text-gray-500 absolute left-3 top-3.5 pointer-events-none" />
                <input id="last_name" name="last_name" type="text" required pattern="[A-Za-z\s]+" title="Please enter only alphabets and spaces" minLength="2" value={formData.last_name} onChange={handleChange} className="pl-10 pr-3 py-2 block w-full border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 text-gray-900 placeholder-gray-400 bg-white" placeholder="Last Name *" />
              </div>
              <div className="md:col-span-2 relative">
                <HomeIcon className="h-5 w-5 text-gray-500 absolute left-3 top-3.5 pointer-events-none" />
                <textarea id="address" name="address" required rows="3" pattern="^(?!\d+$).*" title="Address must not be numeric only" minLength="10" value={formData.address} onChange={handleChange} className="pl-10 pr-3 py-2 block w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 text-gray-900 placeholder-gray-400 bg-white" placeholder="Address *" />
              </div>
              <div className="relative">
                <LockClosedIcon className="h-5 w-5 text-gray-500 absolute left-3 top-3.5 pointer-events-none" />
                <input id="password" name="password" type="password" required value={formData.password} onChange={handleChange} className="pl-10 pr-3 py-2 block w-full border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 text-gray-900 placeholder-gray-400 bg-white" placeholder="Password *" />
              </div>
              <div className="relative">
                <LockClosedIcon className="h-5 w-5 text-gray-500 absolute left-3 top-3.5 pointer-events-none" />
                <input id="confirmPassword" name="confirmPassword" type="password" required value={formData.confirmPassword} onChange={handleChange} className="pl-10 pr-3 py-2 block w-full border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 text-gray-900 placeholder-gray-400 bg-white" placeholder="Confirm Password *" />
              </div>
            </div>
            <div className="mt-6">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-lg text-white font-semibold bg-red-600 hover:bg-red-700 transition-all shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-60"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </div>
            <div className="text-center mt-4">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <Link to="/staff-login" className="font-medium text-red-600 hover:text-red-700 transition-colors">Login here</Link>
              </p>
              <Link to="/" className="text-sm text-gray-600 hover:text-gray-700 transition-colors mt-2 block">← Back to Home</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default StaffRegister; 