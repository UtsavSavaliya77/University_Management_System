import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClockIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

function ManagePendingRegistrations() {
  const navigate = useNavigate();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [processing, setProcessing] = useState(false); // Added processing state

  useEffect(() => {
    fetchPendingRegistrations();
  }, []);

  const fetchPendingRegistrations = () => {
    setLoading(true);
    setError('');
    fetch('/api/get_pending_registrations/', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        console.log('Received data from API:', data); // Debug log
        if (data.status === 'success') {
          console.log('Registrations data:', data.registrations); // Debug log
          // Debug each registration's status
          data.registrations.forEach((reg, index) => {
            console.log(`Registration ${index}:`, {
              id: reg.id,
              email: reg.email,
              status: reg.status,
              statusType: typeof reg.status,
              statusLength: reg.status ? reg.status.length : 'undefined'
            });
          });
          setRegistrations(data.registrations);
        } else {
          setError(data.message || 'Failed to load pending registrations.');
        }
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load pending registrations.');
        setLoading(false);
      });
  };

  const handleApprove = async (registrationId) => {
    setProcessing(true);
    try {
      const res = await fetch(`/api/approve_registration/${registrationId}/`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (data.status === 'success') {
        setSuccess('Account approved successfully!');
        // Update the local state to show the approved status
        setRegistrations(prev => prev.map(reg => 
          reg.id === registrationId ? { ...reg, status: 'approved' } : reg
        ));
        // Trigger a custom event to refresh approval history in AdminDashboard
        window.dispatchEvent(new CustomEvent('refreshApprovalHistory'));
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Failed to approve account.');
      }
    } catch {
      setError('Failed to approve account.');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (registrationId) => {
    setProcessing(true);
    try {
      const res = await fetch(`/api/reject_registration/${registrationId}/`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (data.status === 'success') {
        setSuccess('Registration rejected successfully!');
        // Update the local state to show the rejected status
        setRegistrations(prev => prev.map(reg => 
          reg.id === registrationId ? { ...reg, status: 'rejected' } : reg
        ));
        // Trigger a custom event to refresh approval history in AdminDashboard
        window.dispatchEvent(new CustomEvent('refreshApprovalHistory'));
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Failed to reject registration.');
      }
    } catch {
      setError('Failed to reject registration.');
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadgeClasses = (type) => {
    return type === '3' ? 'bg-red-300 bg-opacity-20 text-gray-800' : 'bg-gray-200 text-gray-900';
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-green-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">Pending Registrations</h1>
          <button 
            onClick={() => navigate('/admin-dashboard')} 
            className="bg-green-700 hover:bg-green-900 px-6 py-3 rounded-lg transition-colors font-semibold shadow-md"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>
      <main className="flex-1 container mx-auto px-6 py-10">
        {success && (
          <div className="bg-green-100 border border-green-300 text-green-700 px-6 py-4 rounded-lg mb-6 text-center">
            {success}
          </div>
        )}
        {error && (
          <div className="bg-red-100 border border-red-300 text-red-700 px-6 py-4 rounded-lg mb-6 text-center">
            {error}
          </div>
        )}

        <div className="max-w-6xl mx-auto p-6">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Registration Approval Management</h2>
            <p className="text-gray-600">Review and approve pending student and staff registrations</p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-red-600 mx-auto mb-4"></div>
              <p className="text-gray-700 text-lg font-medium">Loading registrations...</p>
            </div>
          ) : registrations.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">✅</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No Pending Registrations</h3>
              <p className="text-gray-600">All registration requests have been processed.</p>
            </div>
          ) : (
            <div className="overflow-x-auto bg-white rounded-xl shadow-lg">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Account Type</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {registrations.map((registration) => (
                    <tr key={registration.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {registration.first_name} {registration.last_name}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {registration.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                          registration.account_type === '3' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {registration.account_type === '3' ? 'Staff' : 'Student'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                          registration.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          registration.status === 'approved' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {console.log('Status check:', registration.status, '=== pending:', registration.status === 'pending')}
                          {registration.status === 'pending' ? '⏳ Pending' :
                           registration.status === 'approved' ? '✅ Approved' :
                           '❌ Rejected'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {registration.status === 'pending' ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleApprove(registration.id)}
                              disabled={processing}
                              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 font-semibold"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleReject(registration.id)}
                              disabled={processing}
                              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 font-semibold"
                            >
                              Reject
                            </button>
                          </div>
                        ) : registration.status === 'approved' ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                            ✅ Approved
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                            ❌ Rejected
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default ManagePendingRegistrations;
