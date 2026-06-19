import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X,
  User,
  Phone,
  Mail,
  Calendar,
  Activity,
  AlertCircle
} from 'lucide-react';

export default function StudentList() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  // Form Fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [enrollmentDate, setEnrollmentDate] = useState('');
  const [status, setStatus] = useState('Active');

  useEffect(() => {
    fetchStudents();
  }, [search]);

  async function fetchStudents() {
    try {
      setLoading(true);
      setError('');
      const response = await api.get(`/api/students?search=${search}`);
      setStudents(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch students.');
    } finally {
      setLoading(false);
    }
  }

  function handleOpenAdd() {
    setIsEdit(false);
    setCurrentId(null);
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setDob('');
    setEnrollmentDate(new Date().toISOString().split('T')[0]);
    setStatus('Active');
    setShowModal(true);
  }

  function handleOpenEdit(student) {
    setIsEdit(true);
    setCurrentId(student.id);
    setFirstName(student.firstName);
    setLastName(student.lastName);
    setEmail(student.email);
    setPhone(student.phone || '');
    setDob(student.dob || '');
    setEnrollmentDate(student.enrollmentDate || '');
    setStatus(student.status || 'Active');
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const payload = {
      firstName,
      lastName,
      email,
      phone,
      dob: dob || null,
      enrollmentDate,
      status
    };

    try {
      setError('');
      if (isEdit) {
        await api.put(`/api/students/${currentId}`, payload);
      } else {
        await api.post('/api/students', payload);
      }
      setShowModal(false);
      fetchStudents();
    } catch (err) {
      console.error(err);
      setError('Failed to save student record. Check if email is duplicate.');
    }
  }

  async function handleDelete(id) {
    if (window.confirm("Are you sure you want to delete this student? This will also remove all their course enrollments.")) {
      try {
        await api.delete(`/api/students/${id}`);
        fetchStudents();
      } catch (err) {
        console.error(err);
        setError('Failed to delete student.');
      }
    }
  }

  return (
    <div>
      <div className="content-header">
        <div className="page-title">
          <h1>Student Directory</h1>
          <p>Manage, register, and update student profiles</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={18} />
          <span>Add Student</span>
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Main Table Directory */}
      <div className="table-panel glass-panel">
        <div className="table-header-controls">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              className="form-control" 
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading && students.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading student records...</div>
        ) : students.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No student records found.</div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Enrollment Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>
                        {student.firstName} {student.lastName}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
                        <Mail size={14} />
                        <span>{student.email}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
                        <Phone size={14} />
                        <span>{student.phone || 'N/A'}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
                        <Calendar size={14} />
                        <span>{student.enrollmentDate}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-${student.status.toLowerCase()}`}>
                        {student.status}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                        <button className="icon-btn edit" onClick={() => handleOpenEdit(student)} title="Edit Student">
                          <Edit2 size={14} />
                        </button>
                        <button className="icon-btn delete" onClick={() => handleDelete(student.id)} title="Delete Student">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel">
            <div className="modal-header">
              <h2>{isEdit ? 'Edit Student Profile' : 'Register New Student'}</h2>
              <button className="icon-btn" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">First Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    required 
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    required 
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input 
                  type="email" 
                  className="form-control" 
                  required 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="+1 (555) 123-4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Date of Birth</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Enrollment Date</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    required
                    value={enrollmentDate}
                    onChange={(e) => setEnrollmentDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select 
                  className="form-control" 
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  style={{ background: '#121420' }}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <span>Save Record</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
