import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Calendar,
  Home,
  ClipboardList,
  ArrowLeftRight,
  UserPlus,
  LogOut,
  AlertTriangle,
  CalendarCheck2,
  Users,      // ✅ added for manage student assistant
  Bell        // ✅ added for notifications
} from "lucide-react";
import "../styles/AdminSidebar.scss";

function AdminSidebar({ isOpen }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate("/");
  };

  return (
    <aside className={`admin-sidebar ${isOpen ? "expanded" : "collapsed"}`}>
      <div className="logo-section">
        <div className="logo-icon">
          <Calendar size={32} color="#fff" />
        </div>
        {isOpen && (
          <div className="logo-text">
            <h2>E-LibraryLog</h2>
            <p>Admin Dashboard</p>
          </div>
        )}
      </div>

      <nav className="sidebar-menu">
        <ul>
          <li>
            <NavLink to="/admin" className="nav-link">
              <Home size={18} />
              {isOpen && <span>Dashboard</span>}
            </NavLink>
          </li>

          <li>
            <NavLink to="/admin/view-schedules" className="nav-link">
              <ClipboardList size={18} />
              {isOpen && <span>Schedule</span>}
            </NavLink>
          </li>

          <li>
            <NavLink to="/admin/view-leaves" className="nav-link">
              <CalendarCheck2 size={18} />
              {isOpen && <span>View Leaves</span>}
            </NavLink>
          </li>

          <li>
            <NavLink to="/admin/view-shift-exchanges" className="nav-link">
              <ArrowLeftRight size={18} />
              {isOpen && <span>Shift Exchange</span>}
            </NavLink>
          </li>

          <li>
            <NavLink to="/admin/students" className="nav-link">
              <UserPlus size={18} />
              {isOpen && <span>Add Student Assistant</span>}
            </NavLink>
          </li>

          {/* Report Disruption */}
          <li>
            <NavLink to="/admin/disruption" className="nav-link">
              <AlertTriangle size={18} />
              {isOpen && <span>Report Disruption</span>}
            </NavLink>
          </li>

          {/* Manage Student Assistant */}
          <li>
            <NavLink to="/admin/managestudentassistant" className="nav-link">
              <Users size={18} />
              {isOpen && <span>Manage Student Assistant</span>}
            </NavLink>
          </li>

          {/* Notifications */}
          <li>
            <NavLink to="/admin/notificationpage" className="nav-link">
              <Bell size={18} />
              {isOpen && <span>Notifications</span>}
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/hoursworked" className="nav-link">
              <Bell size={18} />
              {isOpen && <span>Hours Worked</span>}
            </NavLink>
          </li>
        </ul>
      </nav>

      <div className="logout-section">
        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={18} />
          {isOpen && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}

export default AdminSidebar;
