

// src/pages/NotificationPage.jsx
import React, { useEffect, useState, useCallback } from "react";
import { Send, ArrowLeft, Bell, Trash2, User } from "lucide-react";
import openSocket from "socket.io-client";
import "../styles/NotificationPage.scss";

const API_BASE_URL = "http://localhost:3100/api/v1";

// ----- helpers -----
const normalizeCampus = (c) => (c || "").toString().trim().toUpperCase();

const getStoredToken = () =>
  localStorage.getItem("token") ||
  localStorage.getItem("accessToken") ||
  localStorage.getItem("jwt") ||
  localStorage.getItem("authToken");

const getAuthHeaders = () => {
  const token = getStoredToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const formatDateTime = (isoOrStr) => {
  if (!isoOrStr) return "";
  const d = new Date(isoOrStr);
  if (Number.isNaN(d.getTime())) return isoOrStr;
  return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
};

// ----- dismissed exchanges (to prevent cleared notifs from coming back) -----
const DISMISSED_EXCHANGE_KEY = "dismissedExchangeIds";

const getDismissedExchangeIds = () => {
  try {
    return JSON.parse(localStorage.getItem(DISMISSED_EXCHANGE_KEY) || "[]");
  } catch {
    return [];
  }
};

const addDismissedExchangeIds = (ids) => {
  const existing = new Set(getDismissedExchangeIds());
  ids.forEach((id) => id && existing.add(id));
  localStorage.setItem(
    DISMISSED_EXCHANGE_KEY,
    JSON.stringify(Array.from(existing))
  );
};

// Convert a shiftExchange record from backend into our local admin notification shape
const exchangeToAdminNotif = (ex) => {
  const requesterName = ex.requester?.name || "Unknown assistant";
  const accepterName = ex.accepter?.name || null;
  const shift = ex.shifts || null;
  const shiftDate = shift?.shift_date ? formatDateTime(shift.shift_date) : "";

  const locationName =
    shift?.schedule?.location?.name ||
    shift?.schedule?.name ||
    shift?.schedule?.locationName ||
    "iCenter";

  let message;
  const status = ex.shift_Exchange_status || "PENDING";
  if (status === "PENDING") {
    if (ex.specific_assistant_id) {
      message = `${requesterName} requested a shift exchange (targeted) for ${shiftDate} at ${locationName}.`;
    } else {
      message = `${requesterName} broadcasted a shift exchange for ${shiftDate} at ${locationName}.`;
    }
  } else if (status === "ACCEPTED") {
    message = `Shift exchange for ${shiftDate} at ${locationName} was ACCEPTED by ${
      accepterName || "another assistant"
    }.`;
  } else if (status === "REJECTED") {
    message = `Shift exchange for ${shiftDate} at ${locationName} was REJECTED by ${
      accepterName || "another assistant"
    }.`;
  } else {
    message = `${requesterName} created a shift exchange: ${status}`;
  }

  if (ex.reason) {
    const r = String(ex.reason || "").trim();
    if (r) message += ` Reason: ${r}`;
  }

  return {
    id: `exchange-${ex.exchange_id}`,
    exchange_id: ex.exchange_id,
    type: "shift-exchange",
    message,
    status,
    requesterName,
    accepterName,
    studentCampus: ex.requester?.campus || ex.requester?.campusName || null,
    createdAt: ex.created_Date || ex.createdAt || new Date().toISOString(),
    raw: ex,
    read: false,
  };
};

const notificationBelongsToCampus = (notif, adminCampus) => {
  if (!adminCampus) return true;
  const notifCampus = normalizeCampus(
    notif.studentCampus || notif.campus || notif.campusName || ""
  );
  if (!notifCampus) return true;
  if (notifCampus === adminCampus) return true;
  if (notifCampus.includes(adminCampus)) return true;
  if (adminCampus.includes(notifCampus)) return true;
  return false;
};

// Merge notifications by id (for localStorage + socket)
const mergeById = (existing, incoming) => {
  const map = new Map();
  existing.forEach((n) => {
    if (!n) return;
    const key = n.id ?? `ls-${n.timestamp}-${Math.random()}`;
    map.set(key, n);
  });
  incoming.forEach((n) => {
    if (!n) return;
    const key = n.id ?? `sock-${n.timestamp}-${Math.random()}`;
    map.set(key, n);
  });
  return Array.from(map.values());
};

// ----- SOCKET CLIENT (single connection for this module) -----
const socket = openSocket("http://localhost:3100", {
  transports: ["websocket"],
  withCredentials: true,
});

// ----- component -----
function NotificationPage() {
  const [adminCampus, setAdminCampus] = useState("");
  const [loginNotifications, setLoginNotifications] = useState([]);
  const [otherNotifications, setOtherNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  // manual form & students
  const [subject, setSubject] = useState("");
  const [manualMessage, setManualMessage] = useState("");
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [isSending, setIsSending] = useState(false);

  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  // ====== read admin campus from localStorage ======
  useEffect(() => {
    try {
      const storedUser =
        JSON.parse(localStorage.getItem("user") || "{}") ||
        JSON.parse(localStorage.getItem("currentUser") || "{}") ||
        {};
      const rawCampus =
        storedUser.campus ||
        storedUser.adminCampus ||
        storedUser.campusName ||
        localStorage.getItem("campus") ||
        "";
      const campusNorm = normalizeCampus(rawCampus);
      setAdminCampus(campusNorm);
    } catch (err) {
      console.error("[NotificationPage] Failed to read campus", err);
      setAdminCampus("");
    }
  }, []);

  // ====== load students for this admin’s campus ======
  useEffect(() => {
    if (!adminCampus) return;

    const fetchStudents = async () => {
      setLoadingStudents(true);
      try {
        const res = await fetch(
          `${API_BASE_URL}/student-assistants/displayAllStudentAssistants`,
          {
            method: "GET",
            headers: getAuthHeaders(),
            credentials: "include",
          }
        );

        if (!res.ok) {
          console.warn(
            "[NotificationPage] Failed to load students, status:",
            res.status
          );
          setStudents([]);
          return;
        }

        const json = await res.json();
        const list = Array.isArray(json.data) ? json.data : [];

        const ac = normalizeCampus(adminCampus);

        const filtered = list.filter((s) => {
          const sc = normalizeCampus(s.campus || s.campusName);
          return sc === ac || sc.includes(ac) || ac.includes(sc);
        });

        const mapped = filtered.map((s) => ({
          id: s.stud_Assistance_id || s.id,
          name: s.name || `${s.first_name || ""} ${s.last_name || ""}`.trim(),
          email: s.user?.email || s.email || "",
          campus: s.campus || s.campusName || "",
        }));

        setStudents(mapped);
      } catch (err) {
        console.error("[NotificationPage] Error loading students:", err);
        setStudents([]);
      } finally {
        setLoadingStudents(false);
      }
    };

    fetchStudents();
  }, [adminCampus]);

  // ====== load existing adminNotifications from localStorage ======
  const reloadLocalAdminNotifications = useCallback(() => {
    const all =
      JSON.parse(localStorage.getItem("adminNotifications") || "[]") || [];
    const visible = all.filter((n) =>
      notificationBelongsToCampus(n, adminCampus)
    );
    setLoginNotifications(visible.filter((n) => n.type === "shift-exchange"));
    setOtherNotifications(visible.filter((n) => n.type !== "shift-exchange"));
  }, [adminCampus]);

  // ====== fetch all shift exchanges from backend, convert & merge ======
  const fetchAndMergeShiftExchanges = useCallback(async () => {
    if (!adminCampus) return;
    setLoading(true);
    setStatusMsg("");
    try {
      const res = await fetch(`${API_BASE_URL}/shift-exchanges/all`, {
        method: "GET",
        headers: getAuthHeaders(),
        credentials: "include",
      });

      if (!res.ok) {
        console.warn(
          "[NotificationPage] Failed to fetch exchanges:",
          res.status
        );
        setStatusMsg("Failed to fetch shift exchanges from backend.");
        return;
      }

      const json = await res.json();
      const items = Array.isArray(json.data) ? json.data : [];

      const dismissedIds = new Set(getDismissedExchangeIds());

      const converted = items
        .map(exchangeToAdminNotif)
        .filter((n) => notificationBelongsToCampus(n, adminCampus))
        .filter((n) => !dismissedIds.has(n.exchange_id)); // don't re-add dismissed

      const existing =
        JSON.parse(localStorage.getItem("adminNotifications") || "[]") || [];

      const existingKeys = new Set(existing.map((e) => e.id));
      const newItems = converted.filter((ci) => !existingKeys.has(ci.id));

      if (newItems.length > 0) {
        const merged = [...newItems, ...existing];
        localStorage.setItem("adminNotifications", JSON.stringify(merged));
        try {
          window.dispatchEvent(
            new StorageEvent("storage", { key: "adminNotifications" })
          );
        } catch {
          // ignore if StorageEvent cannot be constructed
        }
      }

      reloadLocalAdminNotifications();
    } catch (err) {
      console.error(
        "[NotificationPage] fetchAndMergeShiftExchanges error:",
        err
      );
      setStatusMsg("Error loading shift exchanges.");
    } finally {
      setLoading(false);
    }
  }, [adminCampus, reloadLocalAdminNotifications]);

  // ====== initial load ======
  useEffect(() => {
    reloadLocalAdminNotifications();
    fetchAndMergeShiftExchanges();

    const onStorage = (e) => {
      if (e.key === "adminNotifications") {
        reloadLocalAdminNotifications();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [adminCampus, fetchAndMergeShiftExchanges, reloadLocalAdminNotifications]);

  // ⭐ POLLING FALLBACK – re-fetch every 7 seconds
  useEffect(() => {
    if (!adminCampus) return;
    const id = setInterval(() => {
      fetchAndMergeShiftExchanges();
    }, 7000);
    return () => clearInterval(id);
  }, [adminCampus, fetchAndMergeShiftExchanges]);

  // ====== SOCKET.IO: register admin & listen for newNotification ======
  useEffect(() => {
    const onConnect = () => {
      console.log("[NotificationPage] socket connected:", socket.id);
      try {
        const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
        const userId =
          storedUser.user_id ||
          storedUser.id ||
          storedUser.userId ||
          storedUser.admin_id;

        if (userId) {
          socket.emit("registerUser", userId.toString());
        } else {
          console.warn(
            "[NotificationPage] No user id – cannot join user room for sockets"
          );
        }
      } catch (err) {
        console.error("[NotificationPage] parse user error:", err);
      }
    };

    const onNewNotification = (notif) => {
      console.log("[NotificationPage] newNotification via socket:", notif);

      // Ignore dismissed shift-exchange notifications
      if (notif.type === "shift-exchange") {
        const dismissedIds = new Set(getDismissedExchangeIds());
        const exId =
          notif.exchange_id ||
          (typeof notif.id === "string" &&
            notif.id.startsWith("exchange-") &&
            notif.id.split("exchange-")[1]);

        if (exId && dismissedIds.has(exId)) {
          // already dismissed, do not re-add
          return;
        }
      }

      const existing =
        JSON.parse(localStorage.getItem("adminNotifications") || "[]") || [];
      const updated = mergeById(existing, [notif]);

      localStorage.setItem("adminNotifications", JSON.stringify(updated));
      reloadLocalAdminNotifications();
    };

    const onConnectError = (err) => {
      console.warn("[NotificationPage] socket connect_error:", err.message);
    };

    socket.on("connect", onConnect);
    socket.on("newNotification", onNewNotification);
    socket.on("connect_error", onConnectError);

    return () => {
      socket.off("connect", onConnect);
      socket.off("newNotification", onNewNotification);
      socket.off("connect_error", onConnectError);
    };
  }, [reloadLocalAdminNotifications]);

  // ====== mark / clear notifications ======
  const markAsRead = (id) => {
    const all =
      JSON.parse(localStorage.getItem("adminNotifications") || "[]") || [];
    const updated = all.map((n) => (n.id === id ? { ...n, read: true } : n));
    localStorage.setItem("adminNotifications", JSON.stringify(updated));
    reloadLocalAdminNotifications();
    setStatusMsg("");
  };

  const clearAllForCampus = () => {
    const all =
      JSON.parse(localStorage.getItem("adminNotifications") || "[]") || [];

    // collect shift-exchange IDs being cleared for this campus
    const campusExchangeIds = all
      .filter(
        (n) =>
          notificationBelongsToCampus(n, adminCampus) &&
          n.type === "shift-exchange"
      )
      .map((n) => n.exchange_id)
      .filter(Boolean);

    if (campusExchangeIds.length > 0) {
      addDismissedExchangeIds(campusExchangeIds);
    }

    // keep only notifications NOT for this campus
    const remaining = all.filter(
      (n) => !notificationBelongsToCampus(n, adminCampus)
    );

    localStorage.setItem("adminNotifications", JSON.stringify(remaining));
    reloadLocalAdminNotifications();
    setStatusMsg("Cleared notifications for this campus.");
    try {
      window.dispatchEvent(
        new StorageEvent("storage", { key: "adminNotifications" })
      );
    } catch {}
  };

  const unreadCount =
    loginNotifications.filter((n) => !n.read).length +
    otherNotifications.filter((n) => !n.read).length;

  const handleBack = () => window.history.back();

  // ====== select students & send manual notification ======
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

  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!subject || !manualMessage) {
      setStatusMsg("Please fill subject and message.");
      return;
    }
    if (selectedStudents.length === 0) {
      setStatusMsg("Please select at least one student.");
      return;
    }

    setIsSending(true);
    try {
      const newNotifications = selectedStudents.map((id) => {
        const student = students.find((s) => s.id === id);
        return {
          id: `manual-${Date.now()}-${id}`,
          type: "manual-admin",
          subject,
          message: manualMessage,
          studentEmail: student?.email || "",
          studentCampus: adminCampus,
          timestamp: new Date().toISOString(),
          read: false,
        };
      });

      const existingStudentNotifs =
        JSON.parse(localStorage.getItem("studentNotifications") || "[]") || [];
      localStorage.setItem(
        "studentNotifications",
        JSON.stringify([...newNotifications, ...existingStudentNotifs])
      );

      setSubject("");
      setManualMessage("");
      setSelectedStudents([]);
      setStatusMsg(
        `✅ Notification sent to ${newNotifications.length} student(s).`
      );
    } catch (err) {
      console.error("Failed to send manual notifications:", err);
      setStatusMsg("Failed to send notifications.");
    } finally {
      setIsSending(false);
    }
  };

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
        <div style={{ marginLeft: "auto", alignSelf: "center" }}>
          <span style={{ marginRight: 8 }}>
            <Bell size={18} /> Unread: {unreadCount}
          </span>
        </div>
      </div>

      {/* Shift Exchange Alerts */}
      <div className="login-notifications">
        <div className="section-header">
          <h2>
            <Bell size={20} /> Shift Exchange Alerts
          </h2>
          {loginNotifications.length > 0 && (
            <button className="clear-btn" onClick={clearAllForCampus}>
              <Trash2 size={18} /> Clear All
            </button>
          )}
        </div>

        {loading && (
          <p className="empty-msg">Loading shift exchange notifications…</p>
        )}
        {!loading && loginNotifications.length === 0 && !statusMsg && (
          <p className="empty-msg">
            No shift exchange notifications for this campus yet.
          </p>
        )}

        {!loading && loginNotifications.length > 0 && (
          <ul className="notification-list">
            {loginNotifications
              .sort(
                (a, b) =>
                  new Date(b.createdAt).getTime() -
                  new Date(a.createdAt).getTime()
              )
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
                      <p className="notif-message">{note.message}</p>
                      <span className="notif-time">
                        {formatDateTime(note.createdAt)}
                      </span>
                      {note.studentCampus && (
                        <span className="notif-campus">
                          {" "}
                          Campus: {note.studentCampus}{" "}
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
            value={manualMessage}
            onChange={(e) => setManualMessage(e.target.value)}
            rows="6"
            required
          />
        </div>

        <div className="form-group">
          <label>Select Students ({adminCampus || "All Campuses"})</label>
          <div className="student-selector">
            <div className="selector-header">
              <input
                type="checkbox"
                checked={
                  students.length > 0 &&
                  selectedStudents.length === students.length
                }
                onChange={handleSelectAll}
                disabled={students.length === 0}
              />{" "}
              {loadingStudents
                ? "Loading students..."
                : `Select All (${selectedStudents.length}/${students.length})`}
            </div>
            <div className="student-list">
              {!loadingStudents && students.length === 0 && (
                <p className="empty-msg">
                  No students found for this campus.
                </p>
              )}
              {students.map((student) => (
                <div key={student.id} className="student-item">
                  <input
                    type="checkbox"
                    checked={selectedStudents.includes(student.id)}
                    onChange={() => handleStudentSelect(student.id)}
                  />
                  <span>
                    {student.name || "Unnamed"} (
                    {student.email || "no email"})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="send-notification-btn"
          disabled={isSending || students.length === 0}
        >
          {isSending ? (
            <>
              <span className="loading-spinner" /> Sending...
            </>
          ) : (
            <>
              <Send size={20} /> Send Notification
            </>
          )}
        </button>
      </form>

      {statusMsg && (
        <div
          className={`status-message ${
            statusMsg.startsWith("✅") ? "success" : "error"
          }`}
        >
          {statusMsg}
        </div>
      )}
    </div>
  );
}

export default NotificationPage;
