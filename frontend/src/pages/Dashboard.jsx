import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { 
  Users, 
  BookOpen, 
  UserCheck, 
  Award,
  AlertCircle,
  TrendingUp
} from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        setError('');
        const response = await api.get('/api/dashboard/stats');
        setStats(response.data);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch dashboard statistics. Make sure the backend server is running and configured.');
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div className="btn-primary" style={{ padding: '16px 24px', borderRadius: '12px' }}>Loading Dashboard Metrics...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" style={{ margin: '40px' }}>
        <AlertCircle size={24} />
        <div>
          <h4 style={{ fontWeight: '700', marginBottom: '4px' }}>Connection Error</h4>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // Calculate max values for bar scaling
  const maxCourseEnrollment = stats?.courseEnrollments?.length > 0 
    ? Math.max(...stats.courseEnrollments.map(c => c.count)) 
    : 1;

  const maxGradeCount = stats?.gradeDistribution?.length > 0
    ? Math.max(...stats.gradeDistribution.map(g => g.count))
    : 1;

  return (
    <div>
      <div className="content-header">
        <div className="page-title">
          <h1>Dashboard Overview</h1>
          <p>Real-time analytics and student metrics</p>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <div className="stat-icon primary">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <h3>Total Students</h3>
            <p>{stats?.totalStudents || 0}</p>
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-icon success">
            <UserCheck size={24} />
          </div>
          <div className="stat-info">
            <h3>Active Students</h3>
            <p>{stats?.activeStudents || 0}</p>
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-icon secondary">
            <BookOpen size={24} />
          </div>
          <div className="stat-info">
            <h3>Total Courses</h3>
            <p>{stats?.totalCourses || 0}</p>
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-icon warning">
            <Award size={24} />
          </div>
          <div className="stat-info">
            <h3>Enrollments</h3>
            <p>{stats?.totalEnrollments || 0}</p>
          </div>
        </div>
      </div>

      {/* Dashboard Analytics Section */}
      <div className="dashboard-grid">
        {/* Left Side: Course Enrollments */}
        <div className="chart-panel glass-panel">
          <h2>
            <TrendingUp size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Course Enrollment Popularity
          </h2>
          {stats?.courseEnrollments?.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: '40px' }}>No active course enrollments to display.</p>
          ) : (
            <div className="distribution-list">
              {stats?.courseEnrollments?.map((course) => {
                const percentage = (course.count / maxCourseEnrollment) * 100;
                return (
                  <div key={course.courseName} className="distribution-item">
                    <div className="distribution-label">
                      <span>{course.courseName}</span>
                      <span>{course.count} {course.count === 1 ? 'student' : 'students'}</span>
                    </div>
                    <div className="progress-bar-container">
                      <div 
                        className="progress-bar-fill" 
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Grade Distribution */}
        <div className="chart-panel glass-panel">
          <h2>
            <Award size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Grade Distribution
          </h2>
          {stats?.gradeDistribution?.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: '40px' }}>No grades recorded yet.</p>
          ) : (
            <div className="distribution-list">
              {stats?.gradeDistribution?.map((gradeObj) => {
                const percentage = (gradeObj.count / maxGradeCount) * 100;
                return (
                  <div key={gradeObj.grade} className="distribution-item">
                    <div className="distribution-label">
                      <span className={`badge badge-${gradeObj.grade}`}>{gradeObj.grade}</span>
                      <span>{gradeObj.count}</span>
                    </div>
                    <div className="progress-bar-container">
                      <div 
                        className="progress-bar-fill" 
                        style={{ 
                          width: `${percentage}%`,
                          background: gradeObj.grade === 'F' ? 'var(--error)' : 'linear-gradient(90deg, var(--secondary) 0%, var(--primary) 100%)' 
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
