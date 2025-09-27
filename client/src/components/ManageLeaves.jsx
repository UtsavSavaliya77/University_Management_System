import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function ManageLeaves() {
  const [studentLeaves, setStudentLeaves] = useState([]);
  const [staffLeaves, setStaffLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/hod_manage_leaves/', { credentials: 'include' });
      const data = await res.json();
      if (data.status === 'success') {
        // HOD endpoint returns only staff_leaves
        const normalizedStaff = (data.staff_leaves || []).map(item => ({
          id: item.id,
          isStudent: false,
          staff__admin__first_name: item.staff?.admin?.first_name || '',
          staff__admin__last_name: item.staff?.admin?.last_name || '',
          staff__admin__email: item.staff?.admin?.email || '',
          message: item.message,
          date: item.date,
          status: item.status
        }));
        setStudentLeaves([]);
        setStaffLeaves(normalizedStaff);
      } else {
        setError(data.message || 'Failed to load leave requests.');
      }
    } catch (err) {
      setError('Failed to load leave requests.');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (leaveId, isStudent) => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      // HOD endpoint: POST /api/hod_manage_leaves/{leave_id}/ with action approve/reject
      const res = await fetch(`/api/hod_manage_leaves/${leaveId}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'approve', leave_type: isStudent ? 'student' : 'staff' })
      });
      const data = await res.json();
      if (data.status === 'success') {
        setSuccess('Leave approved!');
        fetchLeaves();
      } else {
        setError(data.message || 'Failed to approve leave.');
      }
    } catch (err) {
      setError('Failed to approve leave.');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (leaveId, isStudent) => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/hod_manage_leaves/${leaveId}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'reject', leave_type: isStudent ? 'student' : 'staff' })
      });
      const data = await res.json();
      if (data.status === 'success') {
        setSuccess('Leave rejected!');
        fetchLeaves();
      } else {
        setError(data.message || 'Failed to reject leave.');
      }
    } catch (err) {
      setError('Failed to reject leave.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 0:
        return <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">Pending</span>;
      case 1:
        return <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Approved</span>;
      case 2:
        return <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">Rejected</span>;
      default:
        return <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">Unknown</span>;
    }
  };

  // Combine and format all leaves for display
  const allLeaves = [
    ...studentLeaves.map(leave => ({ ...leave, isStudent: true })),
    ...staffLeaves.map(leave => ({ ...leave, isStudent: false }))
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-700">Loading leave applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-green-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">Manage Leaves</h1>
          <button 
            onClick={() => navigate('/hod-dashboard')} 
            className="bg-green-700 hover:bg-green-900 px-6 py-3 rounded-lg transition-colors font-semibold shadow-md"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>
      <main className="flex-1 container mx-auto px-6 py-10">
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-6 text-center">{error}</div>}
        {success && <div className="bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-lg mb-6 text-center">{success}</div>}
        
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Leave Application Management</h2>
          <p className="text-gray-600">Review and manage all leave applications from students and staff</p>
        </div>

        {allLeaves.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">🌴</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Leave Applications</h3>
            <p className="text-gray-600">There are no pending leave applications to review.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Applicant</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Reason</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {allLeaves.map(leave => (
                    <tr key={leave.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {leave.student__admin__first_name || leave.staff__admin__first_name} {leave.student__admin__last_name || leave.staff__admin__last_name}
                        </div>
                        <div className="text-sm text-gray-600">
                          {leave.student__admin__email || leave.staff__admin__email}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          leave.isStudent ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                        }`}>
                          {leave.isStudent ? 'Student' : 'Staff'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate">{leave.message}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {new Date(leave.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(leave.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {leave.status === 0 && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleApprove(leave.id, leave.isStudent)}
                              className="bg-green-500 text-white px-3 py-1 rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                            >
                              ✅ Approve
                            </button>
                            <button
                              onClick={() => handleReject(leave.id, leave.isStudent)}
                              className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
                            >
                              ❌ Reject
                            </button>
                          </div>
                        )}
                        {leave.status !== 0 && (
                          <span className="text-gray-600 text-sm">Already processed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default ManageLeaves; 