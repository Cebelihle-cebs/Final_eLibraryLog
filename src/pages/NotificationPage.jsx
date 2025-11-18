// src/pages/NotificationPage.jsx
import React, { useState, useEffect } from "react";
import { Send, ArrowLeft, Bell, Trash2, User } from "lucide-react";
import "../styles/NotificationPage.scss";

const normalizeCampus = (c) =>
  (c || "").toString().trim().toUpperCase();

const notificationBelongsToCampus = (notif, adminCampus) => {
  if (!adminCampus) return true; // if we don't know admin campus, show everything

  const notifCampus = normalizeCampus(
    notif.studentCampus || notif.campus || notif.campusName || notif.Campus
  );

  // Old notifications with no campus → visible to everyone
  if (!notifCampus) return true;

  // Match exactly or with "POLOKWANE CAMPUS" vs "POLOKWANE"
  if (notifCampus === adminCampus) return true;
  if (notifCampus.includes(adminCampus)) return true;
  if (adminCampus.includes(notifCampus)) return true;

  return false;
};

function NotificationPage() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [status, setStatus] = useState("");
  const [isSending, setIsSending] = useState(false);

  const [loginNotifications, setLoginNotifications] = useState([]);
  const [adminCampus, setAdminCampus] = useState("");

  const testStudentEmail = "student@tut.ac.za";

  // Mock student data for manual send
  const students = [
    { id: 1, name: "John Smith", email: "student@tut.ac.za" },
    { id: 2, name: "Jane Doe", email: "jane.doe@tut.ac.za" },
    { id: 3, name: "Michael Johnson", email: "michael.johnson@tut.ac.za" },
    { id: 4, name: "Emily Wilson", email: "emily.wilson@tut.ac.za" },
    { id: 5, name: "David Brown", email: "david.brown@tut.ac.za" },
  ];

  /* ====== read admin campus from localStorage ====== */
  useEffect(() => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      const rawCampus =
        storedUser.campus ||
        storedUser.adminCampus ||
        storedUser.campusName ||
        localStorage.getItem("campus") ||
        "";

      const campusNorm = normalizeCampus(rawCampus);
      setAdminCampus(campusNorm);
      console.log("[NotificationPage] admin campus:", campusNorm);
    } catch (err) {
      console.error("[NotificationPage] Failed to read campus", err);
      setAdminCampus("");
    }
  }, []);

  /* ====== load + filter admin notifications by campus ====== */
  const reloadAdminNotifications = () => {
    const all =
      JSON.parse(localStorage.getItem("adminNotifications") || "[]") || [];

    const filtered = all.filter((n) =>
      notificationBelongsToCampus(n, adminCampus)
    );

    console.log(
      "[NotificationPage] all adminNotifications:",
      all.map((n) => ({ id: n.id, campus: n.campus || n.studentCampus }))
    );
    console.log(
      "[NotificationPage] visible for",
      adminCampus,
      ":",
      filtered.map((n) => ({ id: n.id, campus: n.campus || n.studentCampus }))
    );

    setLoginNotifications(filtered);
  };

  useEffect(() => {
    reloadAdminNotifications();

    const onStorage = (e) => {
      if (e.key === "adminNotifications") reloadAdminNotifications();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // re-run whenever adminCampus changes (switch admin)
  }, [adminCampus]);

  /* ====== select students for manual send ====== */
  const handleStudentSelect = (studentId) => {
    setSelectedStudents((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAll = () => {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map((s) => s.id));
    }
  };

  /* ====== send notification (admin → students, mock) ====== */
  const handleSendNotification = (e) => {
    e.preventDefault();

    if (!subject || !message) {
      return setStatus("Please fill in all required fields.");
    }
    if (selectedStudents.length === 0) {
      return setStatus("Please select at least one student to notify.");
    }

    setIsSending(true);

    setTimeout(() => {
      setIsSending(false);
      setStatus(
        `✅ Notification sent successfully to ${selectedStudents.length} student${
          selectedStudents.length > 1 ? "s" : ""
        }!`
      );

      const newNotifications = selectedStudents.map((id) => {
        const student = students.find((s) => s.id === id);
        return {
          id: Date.now() + id,
          subject,
          message,
          studentEmail: student.email,
          timestamp: new Date().toLocaleString(),
          read: false,
          type: "manual-admin",
          // could also attach campus here if you know which campus this list is for
        };
      });

      const existingStudentNotifs =
        JSON.parse(localStorage.getItem("studentNotifications")) || [];

      localStorage.setItem(
        "studentNotifications",
        JSON.stringify([...newNotifications, ...existingStudentNotifs])
      );

      setSubject("");
      setMessage("");
      setSelectedStudents([]);
    }, 1200);
  };

  const handleBack = () => window.history.back();

  /* ====== mark as read / clear (campus-aware) ====== */

  // mark a single notification as read in the global list, then re-filter
  const markAsRead = (id) => {
    const all =
      JSON.parse(localStorage.getItem("adminNotifications") || "[]") || [];

    const updatedAll = all.map((n) =>
      n.id === id ? { ...n, read: true } : n
    );

    localStorage.setItem("adminNotifications", JSON.stringify(updatedAll));
    reloadAdminNotifications();
  };

  // clear ONLY notifications that belong to this admin's campus
  const clearAll = () => {
    const all =
      JSON.parse(localStorage.getItem("adminNotifications") || "[]") || [];

    const remaining = all.filter(
      (n) => !notificationBelongsToCampus(n, adminCampus)
    );

    localStorage.setItem("adminNotifications", JSON.stringify(remaining));
    reloadAdminNotifications();
  };

  const shiftExchangeNotifs = loginNotifications.filter(
    (n) => n.type === "shift-exchange"
  );
  const otherNotifs = loginNotifications.filter(
    (n) => n.type !== "shift-exchange"
  );

  return (
    <div className="notification-page">
      {/* Header */}
      <div className="page-header">
        <button className="back-button" onClick={handleBack}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1>Admin Notifications</h1>
          <p className="campus-label">
            Campus: <strong>{adminCampus || "Unknown"}</strong>
          </p>
        </div>
      </div>

      {/* Shift Exchange Alerts */}
      <div className="login-notifications">
        <div className="section-header">
          <h2>
            <Bell size={20} /> Shift Exchange Alerts
          </h2>
          {shiftExchangeNotifs.length > 0 && (
            <button className="clear-btn" onClick={clearAll}>
              <Trash2 size={18} /> Clear All
            </button>
          )}
        </div>

        {shiftExchangeNotifs.length === 0 ? (
          <p className="empty-msg">
            No shift exchange notifications for this campus yet.
          </p>
        ) : (
          <ul className="notification-list">
            {shiftExchangeNotifs
              .sort((a, b) => b.id - a.id)
              .map((note) => (
                <li
                  key={note.id}
                  className={`notification-item ${
                    note.read ? "read" : "unread"
                  }`}
                >
                  <div className="notif-content">
                    <User size={18} className="notif-icon" />
                    <div>
                      <p className="notif-message">
                        {note.message.replace(/\b[Yy]ou\b/, testStudentEmail)}
                      </p>
                      <span className="notif-time">{note.timestamp}</span>
                      {note.studentCampus && (
                        <span className="notif-campus">
                          Campus: {note.studentCampus}
                        </span>
                      )}
                    </div>
                  </div>
                  {!note.read && (
                    <button
                      className="mark-read-btn"
                      onClick={() => markAsRead(note.id)}
                    >
                      Mark as read
                    </button>
                  )}
                </li>
              ))}
          </ul>
        )}
      </div>

      {/* Other Admin Alerts */}
      <div className="login-notifications">
        <div className="section-header">
          <h2>
            <Bell size={20} /> Other Admin Alerts
          </h2>
          {otherNotifs.length > 0 && (
            <button className="clear-btn" onClick={clearAll}>
              <Trash2 size={18} /> Clear All
            </button>
          )}
        </div>

        {otherNotifs.length === 0 ? (
          <p className="empty-msg">
            No other admin notifications for this campus.
          </p>
        ) : (
          <ul className="notification-list">
            {otherNotifs
              .sort((a, b) => b.id - a.id)
              .map((note) => (
                <li
                  key={note.id}
                  className={`notification-item ${
                    note.read ? "read" : "unread"
                  }`}
                >
                  <div className="notif-content">
                    <User size={18} className="notif-icon" />
                    <div>
                      <p className="notif-message">
                        {note.message.replace(/\b[Yy]ou\b/, testStudentEmail)}
                      </p>
                      <span className="notif-time">{note.timestamp}</span>
                      {note.studentCampus && (
                        <span className="notif-campus">
                          Campus: {note.studentCampus}
                        </span>
                      )}
                    </div>
                  </div>
                  {!note.read && (
                    <button
                      className="mark-read-btn"
                      onClick={() => markAsRead(note.id)}
                    >
                      Mark as read
                    </button>
                  )}
                </li>
              ))}
          </ul>
        )}
      </div>

      {/* Send Notification Form (admin → students) */}
      <form onSubmit={handleSendNotification} className="notification-form">
        <h2 className="form-heading">
          <Send size={18} /> Send Notification
        </h2>

        <div className="form-group">
          <label htmlFor="subject">Subject</label>
          <input
            id="subject"
            type="text"
            placeholder="Enter notification subject..."
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="message">Message</label>
          <textarea
            id="message"
            placeholder="Enter your notification message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows="6"
            required
          />
        </div>

        <div className="form-group">
          <label>Select Students</label>
          <div className="student-selector">
            <div className="selector-header">
              <input
                type="checkbox"
                checked={
                  selectedStudents.length === students.length &&
                  students.length > 0
                }
                onChange={handleSelectAll}
              />{" "}
              Select All ({selectedStudents.length}/{students.length})
            </div>
            <div className="student-list">
              {students.map((student) => (
                <div key={student.id} className="student-item">
                  <input
                    type="checkbox"
                    checked={selectedStudents.includes(student.id)}
                    onChange={() => handleStudentSelect(student.id)}
                  />
                  <span>
                    {student.name} ({student.email})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="send-notification-btn"
          disabled={isSending}
        >
          {isSending ? (
            <>
              <span className="loading-spinner"></span> Sending...
            </>
          ) : (
            <>
              <Send size={20} /> Send Notification
            </>
          )}
        </button>
      </form>

      {status && (
        <div
          className={`status-message ${
            status.startsWith("✅") ? "success" : "error"
          }`}
        >
          {status}
        </div>
      )}
    </div>
  );
}

export default NotificationPage;
