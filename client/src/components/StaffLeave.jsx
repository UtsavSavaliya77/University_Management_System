import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function StaffLeave() {
  const navigate = useNavigate();
  const [leaveList, setLeaveList] = useState([]);
  const [date, setDate] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/staff_get_leave/', { credentials: 'include' });
      const data = await res.json();
      if (data.status === 'success') {
        setLeaveList(data.leaves || []);
      } else {
        setError(data.message || 'Failed to load leave requests.');
      }
    } catch (err) {
      setError('Failed to load leave requests.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    // Frontend validation: date must be strictly in the future (tomorrow or later)
    try {
      if (!date) throw new Error('Please select a leave date');
      const selected = new Date(date + 'T00:00:00');
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      if (selected <= today) {
        throw new Error('Leave date must be from tomorrow onwards.');
      }
    } catch (ve) {
      setLoading(false);
      setError(ve.message || 'Invalid date');
      return;
    }
    try {
      const res = await fetch('/api/staff_apply_leave/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ date, message }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setSuccess('Leave request submitted!');
        setDate('');
        setMessage('');
        fetchLeaves();
      } else {
        setError(data.message || 'Failed to submit leave request.');
      }
    } catch (err) {
      setError('Failed to submit leave request.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 0:
        return <span className="inline-block px-2 py-1 rounded bg-yellow-100 text-yellow-800 font-semibold">Pending</span>;
      case 1:
        return <span className="inline-block px-2 py-1 rounded bg-green-100 text-green-800 font-semibold">Approved</span>;
      case 2:
        return <span className="inline-block px-2 py-1 rounded bg-red-100 text-red-800 font-semibold">Rejected</span>;
      default:
        return <span className="inline-block px-2 py-1 rounded bg-gray-100 text-gray-800 font-semibold">Unknown</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-red-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">Apply for Leave</h1>
          <button 
            onClick={() => navigate('/staff-dashboard')} 
            className="bg-red-700 hover:bg-red-900 px-6 py-3 rounded-lg transition-colors font-semibold shadow-md"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>
      <main className="flex-1 container mx-auto px-6 py-10">
        <div className="max-w-4xl mx-auto p-6">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Leave Management</h2>
            <p className="text-gray-600">Apply for leave and track your leave requests</p>
          </div>

          {/* Apply for Leave Form */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">Apply for Leave</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl mx-auto">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Leave Date *</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white shadow-sm"
                  required
                  min={(() => {
                    const d = new Date();
                    d.setDate(d.getDate() + 1);
                    const yyyy = d.getFullYear();
                    const mm = String(d.getMonth() + 1).padStart(2, '0');
                    const dd = String(d.getDate()).padStart(2, '0');
                    return `${yyyy}-${mm}-${dd}`;
                  })()}
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Reason for Leave *</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  required
                  pattern="^(?!\d+$).*"
                  title="Reason must not be numeric only"
                  minLength="10"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white shadow-sm"
                  placeholder="Please provide a detailed reason for your leave request..."
                />
              </div>
              
              <div className="text-center pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50"
                >
                  {loading ? 'Submitting...' : 'Submit Leave Request'}
                </button>
              </div>
            </form>
          </div>

          {/* Leave History */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">Your Leave Requests</h3>
            
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
                <p className="text-gray-700">Loading leave requests...</p>
              </div>
            ) : leaveList.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-2">📋</div>
                <p className="text-gray-600">No leave requests submitted yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Reason</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Applied On</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {leaveList.map((leave) => (
                      <tr key={leave.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(leave.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 max-w-xs">{leave.message}</div>
                        </td>
                        <td className="px-6 py-4">
                          {leave.status === 0 ? (
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
                              Pending
                            </span>
                          ) : leave.status === 1 ? (
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                              Approved
                            </span>
                          ) : (
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                              Rejected
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {new Date(leave.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default StaffLeave; 