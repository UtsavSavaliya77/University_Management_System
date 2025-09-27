import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function ManageFeedback() {
  const navigate = useNavigate();

  const [studentFeedback, setStudentFeedback] = useState([]);
  const [staffFeedback, setStaffFeedback] = useState([]);
  const [reply, setReply] = useState('');
  const [selectedFeedbackId, setSelectedFeedbackId] = useState(null);
  const [isStudentFeedback, setIsStudentFeedback] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [replyModalOpen, setReplyModalOpen] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [replying, setReplying] = useState(false);

  useEffect(() => {
    fetchFeedback();
  }, []);

  const fetchFeedback = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/hod_manage_feedback/', { credentials: 'include' });
      const data = await res.json();
      if (data.status === 'success') {
        // Normalize to UI shape used in table
        const normStudents = (data.student_feedback || []).map(fb => ({
          id: fb.id,
          student__admin__first_name: fb.student?.admin?.first_name || '',
          student__admin__last_name: fb.student?.admin?.last_name || '',
          student__admin__email: fb.student?.admin?.email || '',
          feedback: fb.feedback,
          created_at: fb.created_at,
          reply: fb.reply || null
        }));
        const normStaff = (data.staff_feedback || []).map(fb => ({
          id: fb.id,
          staff__admin__first_name: fb.staff?.admin?.first_name || '',
          staff__admin__last_name: fb.staff?.admin?.last_name || '',
          staff__admin__email: fb.staff?.admin?.email || '',
          feedback: fb.feedback,
          created_at: fb.created_at,
          reply: fb.reply || null
        }));
        setStudentFeedback(normStudents);
        setStaffFeedback(normStaff);
      } else {
        setError(data.message || 'Failed to load feedback.');
      }
    } catch (err) {
      setError('Failed to load feedback.');
    } finally {
      setLoading(false);
    }
  };

  const openReplyModal = (feedback, isStudent) => {
    setSelectedFeedback(feedback);
    setIsStudentFeedback(isStudent);
    setSelectedFeedbackId(feedback.id);
    setReply(feedback.reply || '');
    setReplyModalOpen(true);
  };

  const handleReply = async () => {
    if (!selectedFeedbackId || !reply.trim()) return;
    
    setReplying(true);
    setError('');
    setSuccess('');
    
    try {
      const res = await fetch('/api/hod_manage_feedback/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ feedback_id: selectedFeedbackId, reply, feedback_type: isStudentFeedback ? 'student' : 'staff' }),
      });
      
      const data = await res.json();
      if (data.status === 'success') {
        setSuccess('Reply sent successfully!');
        setReply('');
        setSelectedFeedbackId(null);
        setReplyModalOpen(false);
        fetchFeedback();
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(data.message || 'Failed to send reply.');
      }
    } catch (err) {
      setError('Failed to send reply.');
    } finally {
      setReplying(false);
    }
  };

  const openViewModal = (feedback) => {
    setSelectedFeedback(feedback);
    setViewModalOpen(true);
  };

  if (loading) {
    return (
              <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-700">Loading feedback...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-green-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">Manage Feedback</h1>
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
        
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
            <p className="text-gray-700">Loading feedback...</p>
          </div>
        )}

        {!loading && (
          <div className="max-w-6xl mx-auto">
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Feedback Management</h2>
              <p className="text-gray-600">Review and reply to feedback from students and staff</p>
            </div>

            {/* Student Feedback */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
              <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">Student Feedback</h3>
              {studentFeedback.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">📚</div>
                  <p className="text-gray-600">No student feedback received yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Student</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Feedback</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {studentFeedback.map((feedback) => (
                        <tr key={feedback.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-900">
                              {feedback.student__admin__first_name} {feedback.student__admin__last_name}
                            </div>
                            <div className="text-sm text-gray-600">{feedback.student__admin__email}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900 max-w-xs truncate">{feedback.feedback}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {new Date(feedback.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {feedback.reply ? (
                              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                                Replied
                              </span>
                            ) : (
                              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
                                Pending
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex gap-2">
                              {!feedback.reply ? (
                                <button 
                                  onClick={() => openReplyModal(feedback, true)} 
                                  className="bg-green-500 text-white p-2 rounded-lg hover:bg-green-600 transition-colors"
                                  title="Reply to Feedback"
                                >
                                  💬
                                </button>
                              ) : (
                                <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                                  ✅ Replied
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Staff Feedback */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">Staff Feedback</h3>
              {staffFeedback.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">👨‍🏫</div>
                  <p className="text-gray-600">No staff feedback received yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Staff</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Feedback</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {staffFeedback.map((feedback) => (
                        <tr key={feedback.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-900">
                              {feedback.staff__admin__first_name} {feedback.staff__admin__last_name}
                            </div>
                            <div className="text-sm text-gray-600">{feedback.staff__admin__email}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900 max-w-xs truncate">{feedback.feedback}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {new Date(feedback.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {feedback.reply ? (
                              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                                Replied
                              </span>
                            ) : (
                              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
                                Pending
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex gap-2">
                              {!feedback.reply ? (
                                <button 
                                  onClick={() => openReplyModal(feedback, false)} 
                                  className="bg-green-500 text-white p-2 rounded-lg hover:bg-green-600 transition-colors"
                                  title="Reply to Feedback"
                                >
                                  💬
                                </button>
                              ) : (
                                <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                                  ✅ Replied
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* View Modal */}
        {viewModalOpen && selectedFeedback && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-2xl mx-4">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Feedback Details</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">From:</label>
                  <p className="text-gray-900">
                    {selectedFeedback.student__admin__first_name || selectedFeedback.staff__admin__first_name} {' '}
                    {selectedFeedback.student__admin__last_name || selectedFeedback.staff__admin__last_name}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Email:</label>
                  <p className="text-gray-900">{selectedFeedback.student__admin__email || selectedFeedback.staff__admin__email}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Feedback:</label>
                  <p className="text-gray-900 bg-red-300 bg-opacity-20 p-4 rounded-lg border border-gray-200">{selectedFeedback.feedback}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Date:</label>
                  <p className="text-gray-900">
                    {selectedFeedback.created_at ? new Date(selectedFeedback.created_at).toLocaleString() : 'N/A'}
                  </p>
                </div>
                {selectedFeedback.reply && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">HOD Reply:</label>
                    <p className="text-gray-900 bg-gray-100 p-4 rounded-lg border border-gray-200">{selectedFeedback.reply}</p>
                  </div>
                )}
              </div>
              <div className="flex justify-end mt-6">
                <button 
                  onClick={() => setViewModalOpen(false)} 
                  className="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Reply Modal */}
        {replyModalOpen && selectedFeedback && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-2xl mx-4">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Reply to Feedback</h3>
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">From:</label>
                  <p className="text-gray-900">
                    {selectedFeedback.student__admin__first_name || selectedFeedback.staff__admin__first_name} {' '}
                    {selectedFeedback.student__admin__last_name || selectedFeedback.staff__admin__last_name}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Feedback:</label>
                  <p className="text-gray-900 bg-red-300 bg-opacity-20 p-4 rounded-lg border border-gray-200">{selectedFeedback.feedback}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Your Reply:</label>
                  <textarea
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="Type your reply to this feedback..."
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setReplyModalOpen(false)} 
                  className="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleReply}
                  disabled={replying || !reply.trim()}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  {replying ? 'Sending...' : 'Send Reply'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default ManageFeedback;
