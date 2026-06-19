import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  GraduationCap, 
  BookOpen, 
  UserCheck, 
  LogOut 
} from 'lucide-react';

export default function Sidebar() {
  const { currentUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error("Failed to log out", error);
    }
  }

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/students', label: 'Students', icon: GraduationCap },
    { path: '/courses', label: 'Courses', icon: BookOpen },
    { path: '/enrollments', label: 'Enrollments', icon: UserCheck },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <GraduationCap size={22} color="#ffffff" />
        </div>
        <h2>SMS Admin</h2>
      </div>

      <ul className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <li key={item.path} className={`sidebar-item ${isActive ? 'active' : ''}`}>
              <Link to={item.path}>
                <Icon size={20} />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="sidebar-footer">
        <div className="user-email" title={currentUser?.email}>
          {currentUser?.email}
        </div>
        <button onClick={handleLogout} className="sidebar-logout btn-secondary btn" style={{ width: '100%', padding: '10px' }}>
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
