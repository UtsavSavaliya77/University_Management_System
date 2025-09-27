import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCircleIcon } from '@heroicons/react/24/outline';

function AdminDashboard() {
  const [courses, setCourses] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/admin_home/', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setCourses(data.courses);
        } else {
          navigate('/');
        }
      });
  }, [navigate]);



  const handleLogout = () => {
    fetch('/api/logout/', { credentials: 'include' })
      .then(() => navigate('/'));
  };

  const actions = [
    { label: 'Pending Registrations', onClick: () => navigate('/pending-registrations'), icon: '⏳' },
    { label: 'Approval History', onClick: () => navigate('/approval-history'), icon: '📋' },
    { label: 'Manage Courses', onClick: () => navigate('/manage-courses'), icon: '📚' },
    { label: 'Manage HODs', onClick: () => navigate('/manage-hods'), icon: '👨‍💼' },
    { label: 'Assign Staff to Courses', onClick: () => navigate('/assign-staff-courses'), icon: '👨‍🏫' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-green-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <UserCircleIcon className="h-10 w-10 text-white" />
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          </div>
          <button onClick={handleLogout} className="bg-red-500 px-4 py-2 rounded text-white font-semibold hover:bg-red-600">Logout</button>
        </div>
      </nav>
      <main className="flex-1 container mx-auto px-4 py-10">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Quick Actions</h2>
          <p className="text-gray-600">Manage courses, HODs, and staff assignments</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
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

        
      </main>
    </div>
  );
}

export default AdminDashboard;
