// src/pages/StudentNotifications.jsx
import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { Bell, Trash2 } from "lucide-react";
import "../styles/StudentNotifications.scss";

function StudentNotifications() {
  const [notifications, setNotifications] = useState([]);

  // 🔹 Helper: get campus from localStorage
  const getCampus = () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const storedCampus =
        localStorage.getItem("campus") ||
        user.campus ||
        user.campusName ||
        "";
      return storedCampus.toUpperCase();
    } catch {
      return "";
    }
  };

  const isPolokwaneStudent = getCampus() === "POLOKWANE";

  useEffect(() => {
    // Load all notifications (regular + shift exchange requests)
    const stored =
      JSON.parse(localStorage.getItem("studentNotifications")) || [];
    const shiftRequests =
      JSON.parse(localStorage.getItem("shiftExchangeRequests")) || [];

    const shiftNotifications = shiftRequests.map((req) => ({
      id: req.id,
      title: "Shift Exchange Request",
      message: `Your peer requested to swap ${req.myShift} with ${req.requestedShift}. Reason: ${req.reason}`,
      timestamp: new Date(req.id).toLocaleString(),
      read: false,
      type: "shift-exchange",
    }));

    let merged = [...shiftNotifications, ...stored].sort(
      (a, b) => b.id - a.id
    );

    // 🔴 Polokwane students must NOT see leave-related notifications
    if (isPolokwaneStudent) {
      merged = merged.filter((n) => {
        const text =
          `${n.type || ""} ${n.title || ""} ${n.message || ""}`.toLowerCase();

        const isLeave =
          n.type === "leave" ||
          text.includes("leave request") ||
          text.includes("leave approval") ||
          text.includes("leave ") ||
          text.includes("sick leave") ||
          text.includes("annual leave");

        return !isLeave;
      });
    }

    setNotifications(merged);
  }, [isPolokwaneStudent]);

  // ✅ Mark single notification as read
  const markAsRead = (id) => {
    const updated = notifications.map((n) =>
      n.id === id ? { ...n, read: true } : n
    );
    setNotifications(updated);

    // Save regular notifications (non-shift) back to localStorage
    const regularNotes = updated.filter(
      (n) => !(n.title || "").includes("Shift Exchange")
    );
    localStorage.setItem("studentNotifications", JSON.stringify(regularNotes));

    // Save shift exchange requests separately
    const shiftNotes = updated.filter((n) =>
      (n.title || "").includes("Shift Exchange")
    );
    const shiftRequests = shiftNotes.map((s) => ({
      id: s.id,
      myShift: "",
      requestedShift: "",
      reason: "",
    }));
    localStorage.setItem(
      "shiftExchangeRequests",
      JSON.stringify(shiftRequests)
    );

    // 🟢 Trigger event so dashboard bell count updates instantly
    window.dispatchEvent(new Event("storage"));
  };

  // ✅ Clear all notifications (only the ones they can see)
  const clearAll = () => {
    // Clear both stores
    localStorage.removeItem("studentNotifications");
    localStorage.removeItem("shiftExchangeRequests");
    setNotifications([]);

    window.dispatchEvent(new Event("storage"));
  };

  return (
    <div className="student-notifications-page-wrapper">
      <Sidebar />
      <div className="student-notifications-page">
        <div className="page-title">
          <h1>Notifications</h1>
        </div>

        {notifications.length === 0 ? (
          <p className="empty-msg">No notifications.</p>
        ) : (
          <>
            <button className="clear-btn" onClick={clearAll}>
              <Trash2 size={18} /> Clear All
            </button>
            <ul className="notification-list">
              {notifications.map((note) => (
                <li
                  key={note.id}
                  className={`notification-item ${
                    note.read ? "read" : "unread"
                  }`}
                >
                  <div className="notif-info">
                    <h3>{note.title}</h3>
                    <p>{note.message}</p>
                    <span className="timestamp">{note.timestamp}</span>
                  </div>
                  {!note.read && (
                    <div className="notif-actions">
                      <button
                        className="mark-read-btn"
                        onClick={() => markAsRead(note.id)}
                      >
                        Mark as read
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

export default StudentNotifications;
