import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClockIcon, CheckCircleIcon, XCircleIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';

function ApprovalHistory() {
  const [approvalHistory, setApprovalHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchApprovalHistory();
    
    // Listen for refresh events from other components
    const handleRefreshHistory = () => {
      fetchApprovalHistory();
    };
    
    window.addEventListener('refreshApprovalHistory', handleRefreshHistory);
    
    return () => {
      window.removeEventListener('refreshApprovalHistory', handleRefreshHistory);
    };
  }, []);

  const fetchApprovalHistory = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/get_approval_history/', { credentials: 'include' });
      const data = await response.json();
      if (data.status === 'success') {
        setApprovalHistory(data.history || []);
      } else {
        setError(data.message || 'Failed to fetch approval history');
      }
    } catch (error) {
      console.error('Failed to fetch approval history:', error);
      setError('Failed to fetch approval history');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchApprovalHistory();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-green-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <ClockIcon className="h-10 w-10 text-white" />
            <h1 className="text-3xl font-bold">Approval History</h1>
          </div>
          <button 
            onClick={() => navigate('/admin-dashboard')} 
            className="bg-green-700 hover:bg-green-900 px-6 py-3 rounded-lg transition-colors font-semibold shadow-md flex items-center gap-2"
          >
            <ArrowLeftIcon className="h-5 w-5" />
            Back to Dashboard
          </button>
        </div>
      </nav>

      <main className="flex-1 container mx-auto px-6 py-10">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Registration Approval History</h2>
            <p className="text-gray-600">Complete audit trail of all approval and rejection actions</p>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
              <div className="text-3xl font-bold text-blue-600">{approvalHistory.length}</div>
              <div className="text-sm text-blue-700">Total Actions</div>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
              <div className="text-3xl font-bold text-green-600">
                {approvalHistory.filter(record => record.action === 'approved').length}
              </div>
              <div className="text-sm text-green-700">Approved</div>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
              <div className="text-3xl font-bold text-red-600">
                {approvalHistory.filter(record => record.action === 'rejected').length}
              </div>
              <div className="text-sm text-red-700">Rejected</div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ClockIcon className="h-6 w-6 text-blue-600" />
                <h3 className="text-xl font-bold text-gray-800">History Records</h3>
              </div>
              <button
                onClick={handleRefresh}
                disabled={loading}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 font-medium flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Refreshing...
                  </>
                ) : (
                  <>
                    🔄 Refresh
                  </>
                )}
              </button>
            </div>
          </div>

          {/* History Table */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-700 text-lg font-medium">Loading approval history...</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg text-center">
              {error}
            </div>
          ) : approvalHistory.length === 0 ? (
            <div className="bg-white rounded-xl shadow-lg p-12 text-center">
              <div className="text-6xl mb-4">📋</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No Approval History</h3>
              <p className="text-gray-600">No registration approvals or rejections have been recorded yet.</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Account Type</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action By</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {approvalHistory.map((record) => (
                      <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {record.first_name} {record.last_name}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {record.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                            record.account_type === '3' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                          }`}>
                            {record.account_type === '3' ? 'Staff' : 'Student'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {record.action === 'approved' ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                              <CheckCircleIcon className="h-3 w-3" />
                              Approved
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                              <XCircleIcon className="h-3 w-3" />
                              Rejected
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {record.action_by}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {new Date(record.action_date).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Pagination Info */}
          {approvalHistory.length > 0 && (
            <div className="mt-6 text-center text-sm text-gray-600">
              Showing {approvalHistory.length} most recent actions
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default ApprovalHistory;
