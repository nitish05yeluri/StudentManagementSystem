import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X,
  Book,
  User,
  Hash,
  FileText,
  AlertCircle
} from 'lucide-react';

export default function CourseList() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  // Form Fields
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [credits, setCredits] = useState(3);
  const [instructor, setInstructor] = useState('');

  useEffect(() => {
    fetchCourses();
  }, [search]);

  async function fetchCourses() {
    try {
      setLoading(true);
      setError('');
      const response = await api.get(`/api/courses?search=${search}`);
      setCourses(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch courses.');
    } finally {
      setLoading(false);
    }
  }

  function handleOpenAdd() {
    setIsEdit(false);
    setCurrentId(null);
    setCode('');
    setName('');
    setDescription('');
    setCredits(3);
    setInstructor('');
    setShowModal(true);
  }

  function handleOpenEdit(course) {
    setIsEdit(true);
    setCurrentId(course.id);
    setCode(course.code);
    setName(course.name);
    setDescription(course.description || '');
    setCredits(course.credits);
    setInstructor(course.instructor || '');
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const payload = {
      code,
      name,
      description,
      credits: parseInt(credits),
      instructor
    };

    try {
      setError('');
      if (isEdit) {
        await api.put(`/api/courses/${currentId}`, payload);
      } else {
        await api.post('/api/courses', payload);
      }
      setShowModal(false);
      fetchCourses();
    } catch (err) {
      console.error(err);
      setError(err.response?.data || 'Failed to save course. Check if course code is already taken.');
    }
  }

  async function handleDelete(id) {
    if (window.confirm("Are you sure you want to delete this course? This will also remove all student enrollments in this course.")) {
      try {
        await api.delete(`/api/courses/${id}`);
        fetchCourses();
      } catch (err) {
        console.error(err);
        setError('Failed to delete course.');
      }
    }
  }

  return (
    <div>
      <div className="content-header">
        <div className="page-title">
          <h1>Course Curriculum</h1>
          <p>Add, edit, and audit courses in the syllabus</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={18} />
          <span>Add Course</span>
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
              placeholder="Search by code or course name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading && courses.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading course records...</div>
        ) : courses.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No courses found.</div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Course Name</th>
                  <th>Credits</th>
                  <th>Instructor</th>
                  <th>Description</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((course) => (
                  <tr key={course.id}>
                    <td>
                      <span className="badge badge-b" style={{ fontWeight: '700' }}>{course.code}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{course.name}</div>
                    </td>
                    <td>
                      <div style={{ color: 'var(--text-main)', fontWeight: '500' }}>{course.credits} Credits</div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
                        <User size={14} />
                        <span>{course.instructor || 'Unassigned'}</span>
                      </div>
                    </td>
                    <td>
                      <div 
                        style={{ 
                          color: 'var(--text-muted)', 
                          maxWidth: '220px', 
                          overflow: 'hidden', 
                          textOverflow: 'ellipsis', 
                          whiteSpace: 'nowrap' 
                        }}
                        title={course.description}
                      >
                        {course.description || 'No description provided.'}
                      </div>
                    </td>
                    <td>
                      <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                        <button className="icon-btn edit" onClick={() => handleOpenEdit(course)} title="Edit Course">
                          <Edit2 size={14} />
                        </button>
                        <button className="icon-btn delete" onClick={() => handleDelete(course.id)} title="Delete Course">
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
              <h2>{isEdit ? 'Edit Course Details' : 'Introduce New Course'}</h2>
              <button className="icon-btn" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Course Code</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="CS101"
                    required 
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Course Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Introduction to Computer Science"
                    required 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Credits</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    min="1" 
                    max="10"
                    required 
                    value={credits}
                    onChange={(e) => setCredits(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Instructor Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Dr. Grace Hopper"
                    value={instructor}
                    onChange={(e) => setInstructor(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Course Description</label>
                <textarea 
                  className="form-control" 
                  rows="4"
                  placeholder="Outline course objectives, prerequisites, and syllabus summary..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <span>Save Course</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
