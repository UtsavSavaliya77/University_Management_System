import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserGroupIcon, UserCircleIcon } from '@heroicons/react/24/outline';

function StaffDashboard() {
  const [subjects, setSubjects] = useState([]);
  const [assignedStudents, setAssignedStudents] = useState([]);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch all assigned subjects for this staff
    fetch('/api/staff_get_all_assigned_subjects/', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setSubjects(data.subjects || []);
        } else {
          navigate('/');
        }
      });
  }, [navigate]);

  const openProfileModal = async () => {
    try {
      const response = await fetch('/api/staff_profile/', { credentials: 'include' });
      const data = await response.json();
      if (data.status === 'success') {
        setProfileData(data.staff);
        setEditForm({
          email: data.staff.admin__email || '',
          address: data.staff.address || ''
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
      const response = await fetch('/api/update_staff_profile/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(editForm),
      });

      const data = await response.json();
      if (data.status === 'success') {
        setSuccess('Profile updated successfully!');
        // Refresh profile data
        const profileResponse = await fetch('/api/staff_profile/', { credentials: 'include' });
        const profileData = await profileResponse.json();
        if (profileData.status === 'success') {
          setProfileData(profileData.staff);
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
    { label: 'Take Attendance', onClick: () => navigate('/staff/attendance'), icon: '📝' },
    { label: 'Apply for Leave', onClick: () => navigate('/staff/leave'), icon: '🌴' },
    { label: 'Send Feedback', onClick: () => navigate('/staff/feedback'), icon: '💬' },
  ];

  const handleLogout = () => {
    fetch('/api/logout/', { credentials: 'include' })
      .then(() => navigate('/'));
  };

  // Helper: group subjects by course
  const groupSubjectsByCourse = (subjects) => {
    const grouped = {};
    subjects.forEach(sub => {
      if (!grouped[sub.course]) grouped[sub.course] = [];
      grouped[sub.course].push(sub);
    });
    return grouped;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-red-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <UserGroupIcon className="h-10 w-10 text-white" />
            <h1 className="text-3xl font-bold">Staff Dashboard</h1>
          </div>
          <button onClick={handleLogout} className="bg-red-500 px-4 py-2 rounded text-white font-semibold hover:bg-red-600">Logout</button>
        </div>
      </nav>
      <main className="flex-1 container mx-auto px-4 py-10">
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {actions.map((action, idx) => (
            <button
              key={action.label}
              onClick={action.onClick}
              className="flex flex-col items-center justify-center rounded-xl shadow-md p-8 text-lg font-semibold hover:scale-105 transition-all bg-white border border-gray-200"
            >
              <span className="text-4xl mb-2">{action.icon}</span>
              <span className="text-gray-800">{action.label}</span>
            </button>
          ))}
        </div>
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h3 className="text-xl font-bold mb-4 text-gray-800">Attendance</h3>
          {subjects.length === 0 ? (
            <div className="text-gray-600">No subjects assigned for attendance.</div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                {subjects.map((subject, index) => (
                  <div key={subject.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded-full font-medium">
                        Subject {index + 1}
                      </span>
                      <span className="text-xs text-gray-600">{subject.course}</span>
                    </div>
                    <h4 className="font-semibold text-gray-800 text-lg mb-1">{subject.name}</h4>
                    <p className="text-sm text-gray-600 mb-3">Course: {subject.course}</p>
                    <button
                      onClick={() => navigate(`/staff/attendance?subject=${subject.id}`)}
                      className="w-full bg-red-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-red-700 transition-colors"
                    >
                      Take Attendance
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-xl font-bold mb-4 text-gray-800">Assigned Subjects</h3>
          {subjects.length === 0 ? (
            <div className="text-gray-600">No subjects assigned yet.</div>
          ) : (
            <div className="space-y-4">
              {Object.entries(groupSubjectsByCourse(subjects)).map(([course, courseSubjects]) => (
                <div key={course} className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-800 mb-3 text-lg">{course}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {courseSubjects.map(subject => (
                      <div key={subject.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                        <div className="font-medium text-gray-800">{subject.name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Profile Modal */}
        {profileModalOpen && profileData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-2xl mx-4">
              <div className="flex items-center gap-3 mb-6">
                <UserCircleIcon className="h-8 w-8 text-red-600" />
                <h3 className="text-xl font-bold text-gray-800">Staff Profile</h3>
              </div>
              
              {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">{error}</div>}
              {success && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">{success}</div>}

              <form onSubmit={handleProfileEdit} className="space-y-4">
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Address *</label>
                  <textarea
                    value={editForm.address}
                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                    rows="3"
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  />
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
                    className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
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

export default StaffDashboard;
