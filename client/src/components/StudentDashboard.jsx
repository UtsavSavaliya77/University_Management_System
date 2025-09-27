import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AcademicCapIcon, UserCircleIcon } from '@heroicons/react/24/outline';

function StudentDashboard() {
  const [assignedStaff, setAssignedStaff] = useState(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/student_home/', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.status !== 'success') {
          navigate('/');
        }
      });
    // Fetch assigned staff
    fetch('/api/student_assigned_staff/', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success' && data.staff) {
          setAssignedStaff(data.staff);
        }
      });
  }, [navigate]);

  const openProfileModal = async () => {
    try {
      const response = await fetch('/api/student_profile/', { credentials: 'include' });
      const data = await response.json();
      if (data.status === 'success') {
        setProfileData(data.student);
        setEditForm({
          email: data.student.admin__email || '',
          address: data.student.address || '',
          mobile_number: data.student.mobile_number || ''
        });
        setProfileModalOpen(true);
      }
    } catch (err) {
      setError('Failed to load profile data');
    }
  };

  const handleProfileEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/update_student_profile/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(editForm),
      });

      const data = await response.json();
      if (data.status === 'success') {
        setSuccess('Profile updated successfully!');
        // Refresh profile data
        const profileResponse = await fetch('/api/student_profile/', { credentials: 'include' });
        const profileData = await profileResponse.json();
        if (profileData.status === 'success') {
          setProfileData(profileData.student);
        }
        // Close modal after successful save
        setTimeout(() => {
          setProfileModalOpen(false);
          setSuccess('');
        }, 1500);
      } else {
        setError(data.message || 'Failed to update profile');
      }
    } catch (err) {
      setError('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const actions = [
    { label: 'View Profile', onClick: openProfileModal, icon: '👤' },
    { label: 'View Attendance', onClick: () => navigate('/student/attendance'), icon: '📝' },

    { label: 'Send Feedback', onClick: () => navigate('/student/feedback'), icon: '💬' },
    { label: 'View Results', onClick: () => navigate('/student/results'), icon: '🏆' },
  ];

  const handleLogout = () => {
    fetch('/api/logout/', { credentials: 'include' })
      .then(() => navigate('/'));
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-teal-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <AcademicCapIcon className="h-10 w-10 text-white" />
            <h1 className="text-3xl font-bold">Student Dashboard</h1>
          </div>
          <button onClick={handleLogout} className="bg-red-500 px-4 py-2 rounded text-white font-semibold hover:bg-red-600">Logout</button>
        </div>
      </nav>
      <main className="flex-1 container mx-auto px-4 py-10">
        {assignedStaff && (
          <div className="mb-6 bg-white border border-gray-200 rounded-lg p-4 flex items-center gap-4">
            <AcademicCapIcon className="h-8 w-8 text-teal-600" />
            <div>
              <div className="text-lg font-semibold text-gray-900">Assigned Staff: {assignedStaff.name}</div>
              <div className="text-sm text-gray-600">Email: {assignedStaff.email}</div>
            </div>
          </div>
        )}
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Quick Actions</h2>
          <p className="text-gray-600">Access your academic information and services</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
          {actions.map((action, idx) => (
            <button
              key={action.label}
              onClick={action.onClick}
              className="flex flex-col items-center p-6 rounded-xl shadow-lg bg-white hover:bg-gray-50 hover:scale-105 transition-all border border-gray-200"
            >
              <span className="text-3xl mb-2">{action.icon}</span>
              <span className="font-semibold text-lg text-gray-800">{action.label}</span>
            </button>
          ))}
        </div>

        {/* Profile Modal */}
        {profileModalOpen && profileData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-2xl mx-4 max-h-[90vh] overflow-hidden flex flex-col">
              <div className="flex items-center gap-3 mb-6">
                <UserCircleIcon className="h-8 w-8 text-teal-600" />
                <h3 className="text-xl font-bold text-gray-800">Student Profile</h3>
              </div>
              
              {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">{error}</div>}
              {success && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">{success}</div>}

              <form onSubmit={handleProfileEdit} className="space-y-4 flex-1 overflow-y-auto pr-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">First Name</label>
                    <input
                      type="text"
                      value={profileData.admin__first_name || ''}
                      disabled
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Last Name</label>
                    <input
                      type="text"
                      value={profileData.admin__last_name || ''}
                      disabled
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    required
                    pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}"
                    title="Please enter a valid email address"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Address *</label>
                  <textarea
                    value={editForm.address}
                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                    rows="3"
                    required
                    pattern="^(?!\\d+$).*"
                    title="Address must not be numeric only"
                    minLength="10"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Mobile Number</label>
                  <input
                    type="tel"
                    value={editForm.mobile_number}
                    onChange={(e) => setEditForm({ ...editForm, mobile_number: e.target.value })}
                    pattern="[1-9][0-9]{9}"
                    title="Please enter a 10-digit phone number that doesn't start with 0"
                    minLength="10"
                    maxLength="10"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                    placeholder="Enter mobile number"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Gender</label>
                    <input
                      type="text"
                      value={profileData.gender || ''}
                      disabled
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Course</label>
                    <input
                      type="text"
                      value={profileData.course__name || ''}
                      disabled
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Session Start</label>
                    <input
                      type="text"
                      value={profileData.session_start || ''}
                      disabled
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Session End</label>
                    <input
                      type="text"
                      value={profileData.session_end || ''}
                      disabled
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setProfileModalOpen(false)}
                    className="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default StudentDashboard;
