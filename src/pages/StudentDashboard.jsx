// src/pages/StudentDashboard.jsx
import React, { useContext } from "react";
import "../styles/StudentDashboard.scss";
import {
  Calendar,
  FileText,
  ArrowLeftRight,
  Clock,
  Sun,
  Bell
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ReportContext } from "../context/ReportContext";

function StudentDashboard() {
  const navigate = useNavigate();
  const { reports } = useContext(ReportContext);

  // Mock data for the dashboard sections
  const upcomingShift = {
    date: "Wednesday, Oct 26",
    time: "10:00 AM - 02:00 PM",
    location: "I-Center, Library Building",
    status: "Confirmed"
  };

  const hoursSummary = {
    thisWeek: "20.5 hours",
    thisMonth: "82.0 hours"
  };

  const remainingLeave = {
    days: "3 days",
    total: "5 days"
  };

  const notifications = [
    {
      id: 1,
      title: "Important Announcement",
      message: "Campus Strike Notification",
      time: "Just now",
      icon: <Bell size={20} />
    },
    {
      id: 2,
      title: "Shift Change Request",
      message: "Your request for a shift change on Oct 28 has been approved.",
      time: "2 hours ago",
      icon: <Clock size={20} />
    }
  ];

  return (
    <div className="dashboard-container">
      {/* Main Content Area */}
      <div className="main-content">
        {/* Dashboard Header */}
        <div className="dashboard-header">
          <h1>Dashboard</h1>
          <button className="back-button">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M5 12L12 5M5 12L12 19" />
            </svg>
          </button>
        </div>

        {/* Welcome Section */}
        <div className="welcome-section">
          <h2>Welcome Back, Student!</h2>
          <p>Here's a quick overview of your upcoming shifts and activities. Stay organized!</p>
        </div>

        {/* Upcoming Shift Section */}
        <div className="section-card">
          <div className="section-header">
            <div className="section-icon">
              <Clock size={20} />
            </div>
            <h3>Upcoming Shift</h3>
          </div>
          <div className="shift-details">
            <p className="shift-date">{upcomingShift.date}</p>
            <p className="shift-time">{upcomingShift.time}</p>
            <div className="shift-status">{upcomingShift.status}</div>
            <p className="shift-location">{upcomingShift.location}</p>
            <button 
              className="view-schedule-btn"
              onClick={() => navigate("/schedule")}
            >
              View Schedule
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions-row">
          <button 
            className="action-button primary"
            onClick={() => navigate("/leave")}
          >
            <FileText size={20} />
            <span>Request Leave</span>
          </button>
          <button 
            className="action-button secondary"
            onClick={() => navigate("/shift-exchange")}
          >
            <ArrowLeftRight size={20} />
            <span>Shift Exchange</span>
          </button>
        </div>

        {/* Hours Summary Section */}
        <div className="section-card">
          <div className="section-header">
            <div className="section-icon">
              <Clock size={20} />
            </div>
            <h3>Hours Summary</h3>
          </div>
          <div className="hours-summary">
            <div className="hours-item">
              <p className="hours-label">This Week</p>
              <p className="hours-value">{hoursSummary.thisWeek}</p>
            </div>
            <div className="hours-item">
              <p className="hours-label">This Month</p>
              <p className="hours-value">{hoursSummary.thisMonth}</p>
            </div>
          </div>
        </div>

        {/* Remaining Leave Section */}
        <div className="section-card">
          <div className="section-header">
            <div className="section-icon">
              <Sun size={20} />
            </div>
            <h3>Remaining leave</h3>
          </div>
          <div className="leave-summary">
            <p className="leave-days">{remainingLeave.days}</p>
            <p className="leave-total">of {remainingLeave.total}</p>
          </div>
        </div>

        {/* Notifications Section */}
        <div className="section-card">
          <h3>Notifications</h3>
          <div className="notifications-list">
            {notifications.map((notification) => (
              <div key={notification.id} className="notification-item">
                <div className="notification-icon">
                  {notification.icon}
                </div>
                <div className="notification-content">
                  <h4>{notification.title}</h4>
                  <p>{notification.message}</p>
                  <span className="notification-time">{notification.time}</span>
                </div>
              </div>
            ))}
          </div>
          <button className="view-all-btn">
            View All Notifications
          </button>
        </div>

        {/* Disruption Reports Section (optional, if needed) */}
        {reports.length > 0 && (
          <div className="section-card">
            <h3>Disruption Reports</h3>
            <div className="reports-list">
              {reports.map((report, index) => (
                <div key={index} className="report-item">
                  <p><strong>Date:</strong> {report.date}</p>
                  <p><strong>Location:</strong> {report.location}</p>
                  <p><strong>Type:</strong> {report.type}</p>
                  <p><strong>Description:</strong> {report.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentDashboard;