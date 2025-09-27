import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function HODManageStaff() {
  const navigate = useNavigate();

  // Data from HOD endpoint
  const [staff, setStaff] = useState([]); // [{id, admin: {first_name,last_name,email}}]
  const [subjects, setSubjects] = useState([]); // [{id,name}]
  const [assignments, setAssignments] = useState([]); // [{staff_id, subject_id}]

  // UI state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [assignError, setAssignError] = useState('');
  const [assignSuccess, setAssignSuccess] = useState('');
  const [assignLoading, setAssignLoading] = useState(false);

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null); // {id, admin: {...}}
  const [assignedSubjectIds, setAssignedSubjectIds] = useState([]); // for selected staff only

  // Derived maps for quick lookups
  const subjectToStaffId = useMemo(() => {
    const map = new Map();
    assignments.forEach(a => map.set(a.subject_id, a.staff_id));
    return map;
  }, [assignments]);

  const staffIdToSubjects = useMemo(() => {
    const map = new Map();
    assignments.forEach(a => {
      if (!map.has(a.staff_id)) map.set(a.staff_id, new Set());
      map.get(a.staff_id).add(a.subject_id);
    });
    return map;
  }, [assignments]);

  const fetchAll = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/hod_assign_staff_subject/', { credentials: 'include' });
      const data = await res.json();
      if (data.status === 'success') {
        setStaff(data.staff || []);
        setSubjects(data.subjects || []);
        setAssignments(data.assignments || []);
      } else {
        setError(data.message || 'Failed to load data');
      }
    } catch (e) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  // Keep modal's assignedSubjectIds in sync with latest assignments
  useEffect(() => {
    if (assignModalOpen && selectedStaff) {
      const current = Array.from(staffIdToSubjects.get(selectedStaff.id) || []);
      setAssignedSubjectIds(current);
    }
  }, [assignments, assignModalOpen, selectedStaff, staffIdToSubjects]);

  const openAssignModal = (s) => {
    setSelectedStaff(s);
    setAssignError('');
    setAssignSuccess('');
    // seed with current assignments for this staff
    const current = Array.from(staffIdToSubjects.get(s.id) || []);
    setAssignedSubjectIds(current);
    setAssignModalOpen(true);
  };

  const toggleSubject = (subjectId) => {
    setAssignError('');
    setAssignedSubjectIds((prev) => (
      prev.includes(subjectId) ? prev.filter(id => id !== subjectId) : [...prev, subjectId]
    ));
  };

  const saveAssignments = async () => {
    if (!selectedStaff) return;

    setAssignLoading(true);
    setAssignError('');
    setAssignSuccess('');

    // Compute diff: add = desired - current, remove = current - desired
    const currentSet = new Set(Array.from(staffIdToSubjects.get(selectedStaff.id) || []));
    const desiredSet = new Set(assignedSubjectIds);

    const toAdd = Array.from(desiredSet).filter(id => !currentSet.has(id));
    const toRemove = Array.from(currentSet).filter(id => !desiredSet.has(id));

    try {
      // Perform adds sequentially to respect backend constraints (one subject may only have one staff)
      for (const subject_id of toAdd) {
        const res = await fetch('/api/hod_assign_staff_subject/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ staff_id: selectedStaff.id, subject_id }),
        });
        const data = await res.json();
        if (data.status !== 'success') {
          throw new Error(data.message || 'Failed to assign a subject');
        }
      }

      // Perform removals
      for (const subject_id of toRemove) {
        const res = await fetch('/api/hod_assign_staff_subject/', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ staff_id: selectedStaff.id, subject_id }),
        });
        const data = await res.json();
        if (data.status !== 'success') {
          throw new Error(data.message || 'Failed to unassign a subject');
        }
      }

      await fetchAll();
      setAssignSuccess('Assignments updated successfully');
      setAssignModalOpen(false);
      setTimeout(() => setAssignSuccess(''), 4000);
    } catch (e) {
      setAssignError(e.message || 'Failed to update assignments');
    } finally {
      setAssignLoading(false);
    }
  };

  const unassignSingle = async (subjectId) => {
    if (!selectedStaff) return;
    setAssignLoading(true);
    setAssignError('');
    setAssignSuccess('');
    try {
      const res = await fetch('/api/hod_assign_staff_subject/', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ staff_id: selectedStaff.id, subject_id: subjectId }),
      });
      const data = await res.json();
      if (data.status !== 'success') throw new Error(data.message || 'Failed to unassign');
      // refresh data; assignedSubjectIds will sync via useEffect
      await fetchAll();
      setAssignSuccess('Subject unassigned');
      setTimeout(() => setAssignSuccess(''), 3000);
    } catch (e) {
      setAssignError(e.message || 'Failed to unassign');
    } finally {
      setAssignLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading staff...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-rose-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">Manage Staff</h1>
          <button
            onClick={() => navigate('/hod-dashboard')}
            className="bg-rose-700 hover:bg-rose-600 px-6 py-3 rounded-lg transition-colors font-semibold shadow-md"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>

      <main className="flex-1 container mx-auto px-6 py-10">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-6 text-center">{error}</div>
        )}
        {assignSuccess && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-lg mb-6 text-center">{assignSuccess}</div>
        )}
        {assignError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-6 text-center">{assignError}</div>
        )}

        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Staff Management</h2>
          <p className="text-gray-600">View and manage staff in your course</p>
        </div>

        <div className="overflow-x-auto bg-white rounded-xl shadow-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Email</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Assigned Subjects</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {staff.map((s) => {
                const assignedCount = (staffIdToSubjects.get(s.id) || new Set()).size;
                return (
                  <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{s.admin.first_name} {s.admin.last_name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{s.admin.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {assignedCount > 0 ? (
                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                          {assignedCount} subject{assignedCount === 1 ? '' : 's'}
                        </span>
                      ) : (
                        <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs font-medium">No subjects</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => openAssignModal(s)}
                        className="bg-rose-600 text-white px-3 py-1 rounded-lg hover:bg-rose-700 transition-colors"
                      >
                        Assign Subjects
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {assignModalOpen && selectedStaff && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-lg mx-4">
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                Manage Subject Assignments for {selectedStaff.admin.first_name} {selectedStaff.admin.last_name}
              </h3>
              <p className="text-gray-600 text-sm mb-4">
                • Check to assign; uncheck to unassign
              </p>

              {assignedSubjectIds.length > 0 && (
                <div className="bg-gray-50 border border-gray-200 text-gray-700 px-3 py-2 rounded mb-4">
                  Currently assigned: <strong>{assignedSubjectIds.length}</strong>
                </div>
              )}

              <div className="max-h-64 overflow-y-auto mb-4">
                {subjects.length === 0 ? (
                  <div className="text-gray-500">No subjects available.</div>
                ) : (
                  subjects.map((subj) => {
                    const assignedTo = subjectToStaffId.get(subj.id) || null;
                    const isAssignedToOther = assignedTo !== null && assignedTo !== selectedStaff.id;
                    const isCurrentlyAssigned = assignedSubjectIds.includes(subj.id);
                    return (
                      <div
                        key={subj.id}
                        className={`flex items-center gap-2 mb-3 p-2 border border-gray-200 rounded transition-colors ${
                          isAssignedToOther ? 'bg-gray-100 opacity-60' : 'hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isCurrentlyAssigned}
                          onChange={() => toggleSubject(subj.id)}
                          disabled={isAssignedToOther}
                          id={`subject-${subj.id}`}
                          className={`w-4 h-4 text-gray-600 focus:ring-rose-500 border-gray-300 rounded ${
                            isAssignedToOther ? 'cursor-not-allowed opacity-50' : ''
                          }`}
                        />
                        <label
                          htmlFor={`subject-${subj.id}`}
                          className={`flex-1 ${isAssignedToOther ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                        >
                          <span className="font-medium text-gray-900">{subj.name}</span>
                          {isCurrentlyAssigned && (
                            <span className="text-green-600 text-xs ml-2 bg-green-100 px-2 py-1 rounded">✓ Currently Assigned</span>
                          )}
                          {isAssignedToOther && (
                            <span className="text-red-600 text-xs ml-2 bg-red-100 px-2 py-1 rounded">Assigned to other staff</span>
                          )}
                        </label>
                        {isCurrentlyAssigned && (
                          <button
                            onClick={() => unassignSingle(subj.id)}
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
                <button
                  onClick={() => setAssignModalOpen(false)}
                  className="bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={saveAssignments}
                  disabled={assignLoading}
                  className="bg-rose-600 text-white px-4 py-2 rounded hover:bg-rose-700 transition-colors disabled:opacity-50"
                >
                  {assignLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default HODManageStaff;
