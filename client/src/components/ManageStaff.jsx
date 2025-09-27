import React, { useState, useEffect } from 'react';
import { UserIcon } from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';

function ManageStaff() {
  const navigate = useNavigate();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [assignSubjectsModalOpen, setAssignSubjectsModalOpen] = useState(false);
  const [allSubjects, setAllSubjects] = useState([]);
  const [assignedSubjectIds, setAssignedSubjectIds] = useState([]);
  const [assignError, setAssignError] = useState('');
  const [assignSuccess, setAssignSuccess] = useState('');
  const [assignLoading, setAssignLoading] = useState(false);


  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = () => {
    setLoading(true);
    setError('');
    fetch('/api/manage_staff/', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setStaff(data.staffs);
        } else {
          setError(data.message || 'Failed to load staff.');
        }
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load staff.');
        setLoading(false);
      });
  };

  const openEditModal = (member) => {
    setSelectedStaff(member);
    setEditForm({
      first_name: member.admin__first_name,
      last_name: member.admin__last_name,
      email: member.admin__email,
      address: member.address,
    });
    setEditModalOpen(true);
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/edit_staff/${selectedStaff.id}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setEditModalOpen(false);
        fetchStaff();
      } else {
        setError(data.message || 'Failed to update staff.');
      }
    } catch {
      setError('Failed to update staff.');
    }
    setSaving(false);
  };

  const openDeleteModal = (member) => {
    setSelectedStaff(member);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/delete_staff/${selectedStaff.id}/`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json();
      if (data.status === 'success') {
        setDeleteModalOpen(false);
        fetchStaff();
      } else {
        setError(data.message || 'Failed to delete staff.');
      }
    } catch {
      setError('Failed to delete staff.');
    }
    setSaving(false);
  };

  const openAssignSubjectsModal = async (staff) => {
    setSelectedStaff(staff);
    setAssignSubjectsModalOpen(true);
    setAssignError('');
    setAssignSuccess('');
    setAssignLoading(true);
    
    try {
      console.log('Opening assign subjects modal for staff:', staff.id);
      
      // Fetch all subjects
      const res = await fetch('/api/manage_subjects/', { credentials: 'include' });
      const data = await res.json();
      console.log('Subjects API response:', data);
      
      if (data.status === 'success') {
        setAllSubjects(data.subjects || []);
        console.log('All subjects loaded:', data.subjects);
        
        // Fetch assigned subjects for this staff
        try {
          const assignedRes = await fetch(`/api/get_assigned_subjects/${staff.id}/`, { credentials: 'include' });
          const assignedData = await assignedRes.json();
          console.log('Assigned subjects API response:', assignedData);
          
          if (assignedData.status === 'success') {
            setAssignedSubjectIds(Array.isArray(assignedData.assigned_subject_ids) ? assignedData.assigned_subject_ids : []);
            console.log('Assigned subject IDs set:', assignedData.assigned_subject_ids);
          } else {
            console.error('Failed to fetch assigned subjects:', assignedData.message);
            setAssignError('Failed to fetch assigned subjects: ' + assignedData.message);
            // Set empty array as fallback
            setAssignedSubjectIds([]);
          }
        } catch (assignedErr) {
          console.error('Error fetching assigned subjects:', assignedErr);
          setAssignError('Failed to fetch assigned subjects: ' + assignedErr.message);
          // Set empty array as fallback
          setAssignedSubjectIds([]);
        }
      } else {
        console.error('Failed to fetch subjects:', data.message);
        setAssignError('Failed to fetch subjects: ' + data.message);
      }
    } catch (err) {
      console.error('Error in openAssignSubjectsModal:', err);
      setAssignError('Failed to load subjects: ' + err.message);
    } finally {
      setAssignLoading(false);
    }
  };

  // Helper: group subjects by course
  const groupSubjectsByCourse = (subjects) => {
    const grouped = {};
    subjects.forEach(sub => {
      if (!grouped[sub.course__name]) grouped[sub.course__name] = [];
      grouped[sub.course__name].push(sub);
    });
    return grouped;
  };

  // Remove grouping by course, allow multiple subjects to be assigned (checkboxes, multiple selection)
  const handleAssignSubjectsChange = (subjectId) => {
    setAssignError('');
    if (assignedSubjectIds.includes(subjectId)) {
      // Remove subject if already selected
      setAssignedSubjectIds(assignedSubjectIds.filter(id => id !== subjectId));
    } else {
      // Add subject if not selected
      setAssignedSubjectIds([...assignedSubjectIds, subjectId]);
    }
  };

  const handleAssignSubjectsSubmit = async () => {
    if (!selectedStaff) {
      setAssignError('No staff member selected');
      return;
    }
    
    setAssignLoading(true);
    setAssignError('');
    setAssignSuccess('');
    
    try {
      console.log('Assigning subjects:', assignedSubjectIds, 'to staff:', selectedStaff.id);
      
      const requestBody = { subject_ids: assignedSubjectIds };
      console.log('Request body:', requestBody);
      
      const res = await fetch(`/api/assign_subjects_to_staff/${selectedStaff.id}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(requestBody)
      });
      
      console.log('Assign subjects response status:', res.status);
      const data = await res.json();
      console.log('Assign subjects response data:', data);
      
      if (data.status === 'success') {
        setAssignSubjectsModalOpen(false);
        setAssignSuccess(data.message || `Subjects assigned successfully to ${selectedStaff.admin__first_name} ${selectedStaff.admin__last_name}.`);
        fetchStaff();
        setTimeout(() => setAssignSuccess(''), 5000);
      } else {
        setAssignError(data.message || 'Failed to assign subjects');
      }
    } catch (err) {
      console.error('Error assigning subjects:', err);
      setAssignError('Failed to assign subjects: ' + err.message);
    } finally {
      setAssignLoading(false);
    }
  };

  const handleUnassignSubject = async () => {
    if (!selectedStaff) {
      setAssignError('No staff member selected');
      return;
    }
    
    if (!assignedSubjectIds.length) {
      setAssignError('No subjects to unassign');
      return;
    }
    
    setAssignLoading(true);
    setAssignError('');
    setAssignSuccess('');
    
    try {
      console.log('Unassigning all subjects from staff:', selectedStaff.id);
      
      const requestBody = { subject_ids: [] };
      console.log('Unassign request body:', requestBody);
      
      const res = await fetch(`/api/assign_subjects_to_staff/${selectedStaff.id}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(requestBody)
      });
      
      console.log('Unassign subjects response status:', res.status);
      const data = await res.json();
      console.log('Unassign subjects response data:', data);
      
      if (data.status === 'success') {
        setAssignSubjectsModalOpen(false);
        setAssignSuccess(`All subjects unassigned from ${selectedStaff.admin__first_name} ${selectedStaff.admin__last_name}.`);
        fetchStaff();
        setTimeout(() => setAssignSuccess(''), 5000);
      } else {
        setAssignError('Failed to unassign subjects: ' + (data.message || 'Unknown error'));
      }
    } catch (err) {
      console.error('Error unassigning subjects:', err);
      setAssignError('Failed to unassign subjects: ' + err.message);
    } finally {
      setAssignLoading(false);
    }
  };

  const handleUnassignIndividualSubject = async (subjectId) => {
    if (!selectedStaff) {
      setAssignError('No staff member selected');
      return;
    }
    
    setAssignLoading(true);
    setAssignError('');
    setAssignSuccess('');
    
    try {
      console.log('Unassigning subject', subjectId, 'from staff:', selectedStaff.id);
      
      const res = await fetch(`/api/unassign_subject_from_staff/${selectedStaff.id}/${subjectId}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      });
      
      console.log('Unassign individual subject response status:', res.status);
      const data = await res.json();
      console.log('Unassign individual subject response data:', data);
      
      if (data.status === 'success') {
        setAssignSuccess(data.message);
        // Refresh the assigned subjects list
        const assignedRes = await fetch(`/api/get_assigned_subjects/${selectedStaff.id}/`, { credentials: 'include' });
        const assignedData = await assignedRes.json();
        if (assignedData.status === 'success') {
          setAssignedSubjectIds(Array.isArray(assignedData.assigned_subject_ids) ? assignedData.assigned_subject_ids : []);
        }
        // Refresh the staff list to update the assignment count
        fetchStaff();
        setTimeout(() => setAssignSuccess(''), 5000);
      } else {
        setAssignError('Failed to unassign subject: ' + (data.message || 'Unknown error'));
      }
    } catch (err) {
      console.error('Error unassigning individual subject:', err);
      setAssignError('Failed to unassign subject: ' + err.message);
    } finally {
      setAssignLoading(false);
    }
  };

  // Track which staff have an assigned subject
  const staffHasAssignedSubject = (staffId) => {
    const staffMember = staff.find(s => s.id === staffId);
    return staffMember && staffMember.assigned_subjects && staffMember.assigned_subjects.length > 0;
  };



  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-green-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">Manage Staff</h1>
          <button 
            onClick={() => navigate('/admin-dashboard')} 
            className="bg-green-700 hover:bg-green-900 px-6 py-3 rounded-lg transition-colors font-semibold shadow-md"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>
      <main className="flex-1 container mx-auto px-6 py-10">
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-6 text-center">{error}</div>}
        {assignSuccess && <div className="bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-lg mb-6 text-center">{assignSuccess}</div>}
        {assignError && <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-6 text-center">{assignError}</div>}
        
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Staff Management</h2>
          <p className="text-gray-600">View and manage existing staff members</p>
        </div>

        <div className="overflow-x-auto bg-white rounded-xl shadow-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Email</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Address</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Assigned Subjects</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {staff.map(staffMember => (
                <tr key={staffMember.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {staffMember.admin__first_name} {staffMember.admin__last_name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{staffMember.admin__email}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{staffMember.address}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {staffMember.assigned_subjects && staffMember.assigned_subjects.length > 0 ? (
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                        {staffMember.assigned_subjects.length} subject{staffMember.assigned_subjects.length !== 1 ? 's' : ''}
                      </span>
                    ) : (
                      <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs font-medium">
                        No subjects
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button 
                      onClick={() => openDeleteModal(staffMember)} 
                      className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition-colors mr-2"
                    >
                      Delete
                    </button>
                    <button 
                      onClick={() => openAssignSubjectsModal(staffMember)} 
                      className="bg-purple-500 text-white px-3 py-1 rounded-lg hover:bg-purple-600 transition-colors"
                    >
                      Assign Subjects
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Edit Modal */}
        {editModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-lg mx-4">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Edit Staff Member</h3>
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">First Name</label>
                    <input
                      type="text"
                      name="first_name"
                      value={editForm.first_name || ''}
                      onChange={handleEditChange}
                      required
                      pattern="[A-Za-z\s]+"
                      title="Please enter only alphabets and spaces"
                      minLength="2"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Last Name</label>
                    <input
                      type="text"
                      name="last_name"
                      value={editForm.last_name || ''}
                      onChange={handleEditChange}
                      required
                      pattern="[A-Za-z\s]+"
                      title="Please enter only alphabets and spaces"
                      minLength="2"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={editForm.email || ''}
                    onChange={handleEditChange}
                    required
                    pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}"
                    title="Please enter a valid email address"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
                  <textarea
                    name="address"
                    value={editForm.address || ''}
                    onChange={handleEditChange}
                    rows="3"
                    pattern="^(?!\d+$).*"
                    title="Address must not be numeric only"
                    minLength="10"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setEditModalOpen(false)} 
                    className="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Cancel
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

        {/* Delete Modal */}
        {deleteModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-red-500 bg-opacity-30 z-50">
            <div className="bg-red-100 rounded-xl shadow-lg p-8 w-full max-w-md mx-4 text-center">
              <h3 className="text-xl font-bold text-red-800 mb-4">Confirm Delete</h3>
              <p className="text-red-700 mb-6">Are you sure you want to delete "{selectedStaff?.admin__first_name} {selectedStaff?.admin__last_name}"? This action cannot be undone.</p>
              <div className="flex justify-center gap-3">
                <button 
                  onClick={() => setDeleteModalOpen(false)} 
                  className="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDelete} 
                  disabled={saving} 
                  className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  {saving ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Assign Subjects Modal */}
        {assignSubjectsModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-lg mx-4">
              <h3 className="text-xl font-bold text-gray-800 mb-2">Manage Subject Assignments for {selectedStaff.admin__first_name} {selectedStaff.admin__last_name}</h3>
              <p className="text-gray-600 text-sm mb-4">
                • Check boxes to assign subjects to this faculty member<br/>
                • Uncheck boxes or click "Unassign" to remove subjects<br/>
                • Subjects assigned to other faculty members are disabled<br/>
                • Unassigned subjects become available for all faculty
              </p>
              {assignedSubjectIds.length > 0 && (
                <div className="bg-gray-50 border border-gray-200 text-gray-700 px-3 py-2 rounded mb-4">
                  Currently assigned: <strong>{assignedSubjectIds.length}</strong> subject{assignedSubjectIds.length !== 1 ? 's' : ''}
                </div>
              )}
              {assignSuccess && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded mb-4">
                  {assignSuccess}
                </div>
              )}
              <div className="max-h-64 overflow-y-auto mb-4">
                {allSubjects.length === 0 ? (
                  <div className="text-gray-500">No subjects available.</div>
                ) : (
                  allSubjects.map(subject => {
                    const isAssignedToOther = subject.staff && subject.staff !== selectedStaff.id;
                    const isCurrentlyAssigned = assignedSubjectIds.includes(subject.id);
                    
                    return (
                      <div key={subject.id} className={`flex items-center gap-2 mb-3 p-2 border border-gray-200 rounded transition-colors ${
                        isAssignedToOther ? 'bg-gray-100 opacity-60' : 'hover:bg-gray-50'
                      }`}>
                        <input
                          type="checkbox"
                          checked={isCurrentlyAssigned}
                          onChange={() => handleAssignSubjectsChange(subject.id)}
                          disabled={isAssignedToOther}
                          id={`subject-${subject.id}`}
                          className={`w-4 h-4 text-gray-600 focus:ring-red-500 border-gray-300 rounded ${
                            isAssignedToOther ? 'cursor-not-allowed opacity-50' : ''
                          }`}
                        />
                        <label 
                          htmlFor={`subject-${subject.id}`} 
                          className={`flex-1 ${isAssignedToOther ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                        >
                          <span className="font-medium text-gray-900">{subject.name}</span>
                          <span className="text-gray-600 text-sm ml-2">{subject.course__name}</span>
                          {isCurrentlyAssigned && (
                            <span className="text-green-600 text-xs ml-2 bg-green-100 px-2 py-1 rounded">
                              ✓ Currently Assigned
                            </span>
                          )}
                          {isAssignedToOther && (
                            <span className="text-red-600 text-xs ml-2 bg-red-100 px-2 py-1 rounded">
                              Assigned to {subject.staff__admin__first_name} {subject.staff__admin__last_name}
                            </span>
                          )}
                        </label>
                        {/* Individual unassign button for currently assigned subjects */}
                        {isCurrentlyAssigned && (
                          <button
                            onClick={() => handleUnassignIndividualSubject(subject.id)}
                            disabled={assignLoading}
                            className="text-red-600 hover:text-red-800 text-xs bg-red-50 hover:bg-red-100 px-2 py-1 rounded transition-colors disabled:opacity-50"
                            title="Unassign this subject"
                          >
                            Unassign
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setAssignSubjectsModalOpen(false)} className="bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300 transition-colors">Cancel</button>
                <button onClick={handleAssignSubjectsSubmit} className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors">
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default ManageStaff;
