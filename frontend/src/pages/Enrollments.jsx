import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { 
  Plus, 
  Trash2, 
  Edit, 
  X, 
  UserCheck, 
  User, 
  BookOpen, 
  Calendar,
  AlertCircle
} from 'lucide-react';

export default function Enrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal States
  const [showAddModal, setShowAddModal] = useState(false);
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [currentEnrollmentId, setCurrentEnrollmentId] = useState(null);

  // Form Fields
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [semester, setSemester] = useState('Fall 2026');
  const [grade, setGrade] = useState('Pending');

  useEffect(() => {
    fetchEnrollments();
  }, []);

  async function fetchEnrollments() {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/api/enrollments');
      setEnrollments(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch enrollments.');
    } finally {
      setLoading(false);
    }
  }

  async function openAddModal() {
    try {
      setError('');
      // Fetch active students and courses to populate dropdown selection lists
      const [studentsRes, coursesRes] = await Promise.all([
        api.get('/api/students'),
        api.get('/api/courses')
      ]);
      setStudents(studentsRes.data);
      setCourses(coursesRes.data);
      
      if (studentsRes.data.length > 0) setSelectedStudentId(studentsRes.data[0].id);
      if (coursesRes.data.length > 0) setSelectedCourseId(coursesRes.data[0].id);
      
      setSemester('Fall 2026');
      setShowAddModal(true);
    } catch (err) {
      console.error(err);
      setError('Failed to load lists of students and courses.');
    }
  }

  function openGradeModal(enrollment) {
    setCurrentEnrollmentId(enrollment.id);
    setGrade(enrollment.grade || 'Pending');
    setShowGradeModal(true);
  }

  async function handleEnroll(e) {
    e.preventDefault();
    if (!selectedStudentId || !selectedCourseId) {
      return setError('Please select both a student and a course.');
    }

    try {
      setError('');
      await api.post('/api/enrollments', {
        studentId: selectedStudentId,
        courseId: selectedCourseId,
        semester
      });
      setShowAddModal(false);
      fetchEnrollments();
    } catch (err) {
      console.error(err);
      setError(err.response?.data || 'Failed to enroll student. Ensure the student is not already enrolled.');
    }
  }

  async function handleUpdateGrade(e) {
    e.preventDefault();
    try {
      setError('');
      await api.put(`/api/enrollments/${currentEnrollmentId}/grade`, { grade });
      setShowGradeModal(false);
      fetchEnrollments();
    } catch (err) {
      console.error(err);
      setError('Failed to update grade.');
    }
  }

  async function handleDelete(id) {
    if (window.confirm("Are you sure you want to cancel this student's enrollment?")) {
      try {
        await api.delete(`/api/enrollments/${id}`);
        fetchEnrollments();
      } catch (err) {
        console.error(err);
        setError('Failed to cancel enrollment.');
      }
    }
  }

  return (
    <div>
      <div className="content-header">
        <div className="page-title">
          <h1>Student Enrollments</h1>
          <p>Enroll students in courses and assign grades</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={18} />
          <span>New Enrollment</span>
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Main Directory Table */}
      <div className="table-panel glass-panel">
        {loading && enrollments.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading enrollment ledger...</div>
        ) : enrollments.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No active enrollments found.</div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course Code</th>
                  <th>Course Name</th>
                  <th>Semester</th>
                  <th>Grade</th>
                  <th>Enrollment Date</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {enrollments.map((enrollment) => (
                  <tr key={enrollment.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <User size={16} className="text-muted" />
                        <div>
                          <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>
                            {enrollment.student.firstName} {enrollment.student.lastName}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{enrollment.student.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-b">{enrollment.course.code}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: '500', color: 'var(--text-main)' }}>{enrollment.course.name}</div>
                    </td>
                    <td>
                      <div style={{ color: 'var(--text-main)', fontWeight: '500' }}>{enrollment.semester}</div>
                    </td>
                    <td>
                      <span className={`badge badge-${enrollment.grade}`}>
                        {enrollment.grade || 'Pending'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
                        <Calendar size={14} />
                        <span>{enrollment.enrollmentDate}</span>
                      </div>
                    </td>
                    <td>
                      <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                        <button className="icon-btn edit" onClick={() => openGradeModal(enrollment)} title="Edit Grade">
                          <Edit size={14} />
                        </button>
                        <button className="icon-btn delete" onClick={() => handleDelete(enrollment.id)} title="Cancel Enrollment">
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

      {/* Add Enrollment Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel">
            <div className="modal-header">
              <h2>Enroll Student in Course</h2>
              <button className="icon-btn" onClick={() => setShowAddModal(false)}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleEnroll}>
              <div className="form-group">
                <label className="form-label">Select Student</label>
                {students.length === 0 ? (
                  <div className="form-control" style={{ color: 'var(--text-muted)' }}>No students registered. Register students first.</div>
                ) : (
                  <select 
                    className="form-control" 
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    style={{ background: '#121420' }}
                  >
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.firstName} {student.lastName} ({student.email})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Select Course</label>
                {courses.length === 0 ? (
                  <div className="form-control" style={{ color: 'var(--text-muted)' }}>No courses available. Add courses first.</div>
                ) : (
                  <select 
                    className="form-control" 
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    style={{ background: '#121420' }}
                  >
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.code} - {course.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Semester</label>
                <select 
                  className="form-control" 
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  style={{ background: '#121420' }}
                >
                  <option value="Fall 2026">Fall 2026</option>
                  <option value="Spring 2026">Spring 2026</option>
                  <option value="Summer 2026">Summer 2026</option>
                  <option value="Winter 2026">Winter 2026</option>
                </select>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={students.length === 0 || courses.length === 0}>
                  <span>Enroll Student</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Grade Modal */}
      {showGradeModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel">
            <div className="modal-header">
              <h2>Assign or Update Grade</h2>
              <button className="icon-btn" onClick={() => setShowGradeModal(false)}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleUpdateGrade}>
              <div className="form-group">
                <label className="form-label">Grade</label>
                <select 
                  className="form-control" 
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  style={{ background: '#121420' }}
                >
                  <option value="Pending">Pending</option>
                  <option value="A+">A+</option>
                  <option value="A">A</option>
                  <option value="B+">B+</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                  <option value="F">F</option>
                </select>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowGradeModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <span>Update Grade</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
