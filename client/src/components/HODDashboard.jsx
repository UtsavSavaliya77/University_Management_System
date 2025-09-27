import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCircleIcon } from '@heroicons/react/24/outline';

function HODDashboard() {
  const [courseData, setCourseData] = useState(null);
  const [stats, setStats] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/hod_home/', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setCourseData(data.course);
          setStats(data.stats);
        } else {
          navigate('/');
        }
      })
      .catch(() => navigate('/'));
  }, [navigate]);

  const handleLogout = () => {
    fetch('/api/logout/', { credentials: 'include' })
      .then(() => navigate('/'));
  };

  if (!courseData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navigation Bar */}
      <nav className="bg-rose-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <UserCircleIcon className="h-8 w-8 text-rose-200" />
            <h1 className="text-3xl font-bold">HOD Dashboard</h1>
          </div>
          <div className="flex items-center space-x-4">
            
            <button 
              onClick={handleLogout}
              className="bg-rose-700 hover:bg-rose-900 px-6 py-3 rounded-lg transition-colors font-semibold shadow-md"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-6 py-10">
        

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="text-center">
              <div className="text-4xl mb-4">👥</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Manage Students</h3>
              <p className="text-gray-600 mb-4">View and manage student information</p>
              <button
                onClick={() => navigate('/manage-students')}
                className="w-full bg-rose-600 text-white px-6 py-3 rounded-lg hover:bg-rose-700 transition-colors font-semibold"
              >
                Manage Students
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="text-center">
              <div className="text-4xl mb-4">📚</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Manage Subjects</h3>
              <p className="text-gray-600 mb-4">Add, edit, and delete course subjects</p>
              <button
                onClick={() => navigate('/manage-subjects')}
                className="w-full bg-rose-600 text-white px-6 py-3 rounded-lg hover:bg-rose-700 transition-colors font-semibold"
              >
                Manage Subjects
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="text-center">
              <div className="text-4xl mb-4">👨‍🏫</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Manage Staff</h3>
              <p className="text-gray-600 mb-4">Assign/unassign subjects to staff</p>
              <button
                onClick={() => navigate('/manage-staff')}
                className="w-full bg-rose-600 text-white px-6 py-3 rounded-lg hover:bg-rose-700 transition-colors font-semibold"
              >
                Manage Staff
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="text-center">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Manage Results</h3>
              <p className="text-gray-600 mb-4">View and manage student results</p>
              <button
                onClick={() => navigate('/manage-results')}
                className="w-full bg-rose-600 text-white px-6 py-3 rounded-lg hover:bg-rose-700 transition-colors font-semibold"
              >
                Manage Results
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="text-center">
              <div className="text-4xl mb-4">✅</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Manage Attendance</h3>
              <p className="text-gray-600 mb-4">Track and manage student attendance</p>
              <button
                onClick={() => navigate('/manage-attendance')}
                className="w-full bg-rose-600 text-white px-6 py-3 rounded-lg hover:bg-rose-700 transition-colors font-semibold"
              >
                Manage Attendance
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="text-center">
              <div className="text-4xl mb-4">📝</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Manage Leave Applications</h3>
              <p className="text-gray-600 mb-4">Review and approve leave requests</p>
              <button
                onClick={() => navigate('/manage-leaves')}
                className="w-full bg-rose-600 text-white px-6 py-3 rounded-lg hover:bg-rose-700 transition-colors font-semibold"
              >
                Manage Leaves
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="text-center">
              <div className="text-4xl mb-4">💬</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Manage Feedback</h3>
              <p className="text-gray-600 mb-4">View and respond to feedback</p>
              <button
                onClick={() => navigate('/manage-feedback')}
                className="w-full bg-rose-600 text-white px-6 py-3 rounded-lg hover:bg-rose-700 transition-colors font-semibold"
              >
                Manage Feedback
              </button>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}

export default HODDashboard;
