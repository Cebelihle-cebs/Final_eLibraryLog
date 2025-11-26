// // // src/pages/StudentNotifications.jsx
// // import React, { useEffect, useState } from "react";
// // import Sidebar from "../components/Sidebar";
// // import { Bell, Trash2 } from "lucide-react";
// // import "../styles/StudentNotifications.scss";

// // function StudentNotifications() {
// //   const [notifications, setNotifications] = useState([]);

// //   // 🔹 Helper: get campus from localStorage
// //   const getCampus = () => {
// //     try {
// //       const user = JSON.parse(localStorage.getItem("user") || "{}");
// //       const storedCampus =
// //         localStorage.getItem("campus") ||
// //         user.campus ||
// //         user.campusName ||
// //         "";
// //       return storedCampus.toUpperCase();
// //     } catch {
// //       return "";
// //     }
// //   };

// //   const isPolokwaneStudent = getCampus() === "POLOKWANE";

// //   useEffect(() => {
// //     // Load all notifications (regular + shift exchange requests)
// //     const stored =
// //       JSON.parse(localStorage.getItem("studentNotifications")) || [];
// //     const shiftRequests =
// //       JSON.parse(localStorage.getItem("shiftExchangeRequests")) || [];

// //     const shiftNotifications = shiftRequests.map((req) => ({
// //       id: req.id,
// //       title: "Shift Exchange Request",
// //       message: `Your peer requested to swap ${req.myShift} with ${req.requestedShift}. Reason: ${req.reason}`,
// //       timestamp: new Date(req.id).toLocaleString(),
// //       read: false,
// //       type: "shift-exchange",
// //     }));

// //     let merged = [...shiftNotifications, ...stored].sort(
// //       (a, b) => b.id - a.id
// //     );

// //     // 🔴 Polokwane students must NOT see leave-related notifications
// //     if (isPolokwaneStudent) {
// //       merged = merged.filter((n) => {
// //         const text =
// //           `${n.type || ""} ${n.title || ""} ${n.message || ""}`.toLowerCase();

// //         const isLeave =
// //           n.type === "leave" ||
// //           text.includes("leave request") ||
// //           text.includes("leave approval") ||
// //           text.includes("leave ") ||
// //           text.includes("sick leave") ||
// //           text.includes("annual leave");

// //         return !isLeave;
// //       });
// //     }

// //     setNotifications(merged);
// //   }, [isPolokwaneStudent]);

// //   // ✅ Mark single notification as read
// //   const markAsRead = (id) => {
// //     const updated = notifications.map((n) =>
// //       n.id === id ? { ...n, read: true } : n
// //     );
// //     setNotifications(updated);

// //     // Save regular notifications (non-shift) back to localStorage
// //     const regularNotes = updated.filter(
// //       (n) => !(n.title || "").includes("Shift Exchange")
// //     );
// //     localStorage.setItem("studentNotifications", JSON.stringify(regularNotes));

// //     // Save shift exchange requests separately
// //     const shiftNotes = updated.filter((n) =>
// //       (n.title || "").includes("Shift Exchange")
// //     );
// //     const shiftRequests = shiftNotes.map((s) => ({
// //       id: s.id,
// //       myShift: "",
// //       requestedShift: "",
// //       reason: "",
// //     }));
// //     localStorage.setItem(
// //       "shiftExchangeRequests",
// //       JSON.stringify(shiftRequests)
// //     );

// //     // 🟢 Trigger event so dashboard bell count updates instantly
// //     window.dispatchEvent(new Event("storage"));
// //   };

// //   // ✅ Clear all notifications (only the ones they can see)
// //   const clearAll = () => {
// //     // Clear both stores
// //     localStorage.removeItem("studentNotifications");
// //     localStorage.removeItem("shiftExchangeRequests");
// //     setNotifications([]);

// //     window.dispatchEvent(new Event("storage"));
// //   };

// //   return (
// //     <div className="student-notifications-page-wrapper">
// //       <Sidebar />
// //       <div className="student-notifications-page">
// //         <div className="page-title">
// //           <h1>Notifications</h1>
// //         </div>

// //         {notifications.length === 0 ? (
// //           <p className="empty-msg">No notifications.</p>
// //         ) : (
// //           <>
// //             <button className="clear-btn" onClick={clearAll}>
// //               <Trash2 size={18} /> Clear All
// //             </button>
// //             <ul className="notification-list">
// //               {notifications.map((note) => (
// //                 <li
// //                   key={note.id}
// //                   className={`notification-item ${
// //                     note.read ? "read" : "unread"
// //                   }`}
// //                 >
// //                   <div className="notif-info">
// //                     <h3>{note.title}</h3>
// //                     <p>{note.message}</p>
// //                     <span className="timestamp">{note.timestamp}</span>
// //                   </div>
// //                   {!note.read && (
// //                     <div className="notif-actions">
// //                       <button
// //                         className="mark-read-btn"
// //                         onClick={() => markAsRead(note.id)}
// //                       >
// //                         Mark as read
// //                       </button>
// //                     </div>
// //                   )}
// //                 </li>
// //               ))}
// //             </ul>
// //           </>
// //         )}
// //       </div>
// //     </div>
// //   );
// // }

// // export default StudentNotifications;



















// // // src/pages/NotificationPage.jsx
// // import React, { useEffect, useState, useCallback } from "react";
// // import { Send, ArrowLeft, Bell, Trash2, User } from "lucide-react";
// // import "../styles/NotificationPage.scss";

// // const API_BASE_URL = "http://localhost:3100/api/v1";

// // // ----- helpers -----
// // const normalizeCampus = (c) => (c || "").toString().trim().toUpperCase();

// // const getStoredToken = () =>
// //   localStorage.getItem("token") ||
// //   localStorage.getItem("accessToken") ||
// //   localStorage.getItem("jwt") ||
// //   localStorage.getItem("authToken");

// // const getAuthHeaders = () => {
// //   const token = getStoredToken();
// //   return {
// //     "Content-Type": "application/json",
// //     ...(token ? { Authorization: `Bearer ${token}` } : {}),
// //   };
// // };

// // const formatDateTime = (isoOrStr) => {
// //   if (!isoOrStr) return "";
// //   const d = new Date(isoOrStr);
// //   if (Number.isNaN(d.getTime())) return isoOrStr;
// //   return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], {
// //     hour: "2-digit",
// //     minute: "2-digit",
// //   })}`;
// // };

// // // Convert a shiftExchange record from backend into our local admin notification shape
// // const exchangeToAdminNotif = (ex) => {
// //   const requesterName = ex.requester?.name || "Unknown assistant";
// //   const accepterName = ex.accepter?.name || null;
// //   const shift = ex.shifts || null;
// //   const shiftDate = shift?.shift_date ? formatDateTime(shift.shift_date) : "";

// //   const locationName =
// //     shift?.schedule?.location?.name ||
// //     shift?.schedule?.name ||
// //     shift?.schedule?.locationName ||
// //     "iCenter";

// //   let message;
// //   const status = ex.shift_Exchange_status || "PENDING";
// //   if (status === "PENDING") {
// //     if (ex.specific_assistant_id) {
// //       message = `${requesterName} requested a shift exchange (targeted) for ${shiftDate} at ${locationName}.`;
// //     } else {
// //       message = `${requesterName} broadcasted a shift exchange for ${shiftDate} at ${locationName}.`;
// //     }
// //   } else if (status === "ACCEPTED") {
// //     message = `Shift exchange for ${shiftDate} at ${locationName} was ACCEPTED by ${
// //       accepterName || "another assistant"
// //     }.`;
// //   } else if (status === "REJECTED") {
// //     message = `Shift exchange for ${shiftDate} at ${locationName} was REJECTED by ${
// //       accepterName || "another assistant"
// //     }.`;
// //   } else {
// //     message = `${requesterName} created a shift exchange: ${status}`;
// //   }

// //   if (ex.reason) {
// //     const r = String(ex.reason || "").trim();
// //     if (r) message += ` Reason: ${r}`;
// //   }

// //   return {
// //     id: `exchange-${ex.exchange_id}`,
// //     exchange_id: ex.exchange_id,
// //     type: "shift-exchange",
// //     message,
// //     status,
// //     requesterName,
// //     accepterName,
// //     studentCampus: ex.requester?.campus || ex.requester?.campusName || null,
// //     createdAt: ex.created_Date || ex.createdAt || new Date().toISOString(),
// //     raw: ex,
// //     read: false,
// //   };
// // };

// // const notificationBelongsToCampus = (notif, adminCampus) => {
// //   if (!adminCampus) return true;
// //   const notifCampus = normalizeCampus(
// //     notif.studentCampus || notif.campus || notif.campusName || ""
// //   );
// //   if (!notifCampus) return true;
// //   if (notifCampus === adminCampus) return true;
// //   if (notifCampus.includes(adminCampus)) return true;
// //   if (adminCampus.includes(notifCampus)) return true;
// //   return false;
// // };

// // // ----- component -----
// // function NotificationPage() {
// //   const [adminCampus, setAdminCampus] = useState("");
// //   const [loginNotifications, setLoginNotifications] = useState([]);
// //   const [otherNotifications, setOtherNotifications] = useState([]);
// //   const [loading, setLoading] = useState(false);
// //   const [statusMsg, setStatusMsg] = useState("");

// //   // manual form & students
// //   const [subject, setSubject] = useState("");
// //   const [manualMessage, setManualMessage] = useState("");
// //   const [selectedStudents, setSelectedStudents] = useState([]);
// //   const [isSending, setIsSending] = useState(false);

// //   const [students, setStudents] = useState([]);
// //   const [loadingStudents, setLoadingStudents] = useState(false);

// //   // ====== read admin campus from localStorage ======
// //   useEffect(() => {
// //     try {
// //       const storedUser =
// //         JSON.parse(localStorage.getItem("user") || "{}") ||
// //         JSON.parse(localStorage.getItem("currentUser") || "{}") ||
// //         {};
// //       const rawCampus =
// //         storedUser.campus ||
// //         storedUser.adminCampus ||
// //         storedUser.campusName ||
// //         localStorage.getItem("campus") ||
// //         "";
// //       const campusNorm = normalizeCampus(rawCampus);
// //       setAdminCampus(campusNorm);
// //     } catch (err) {
// //       console.error("[NotificationPage] Failed to read campus", err);
// //       setAdminCampus("");
// //     }
// //   }, []);

// //   // ====== load students for this admin’s campus ======
// //   useEffect(() => {
// //     if (!adminCampus) return;

// //     const fetchStudents = async () => {
// //       setLoadingStudents(true);
// //       try {
// //         const res = await fetch(
// //           `${API_BASE_URL}/student-assistants/displayAllStudentAssistants`,
// //           {
// //             method: "GET",
// //             headers: getAuthHeaders(),
// //             credentials: "include",
// //           }
// //         );

// //         if (!res.ok) {
// //           console.warn(
// //             "[NotificationPage] Failed to load students, status:",
// //             res.status
// //           );
// //           setStudents([]);
// //           return;
// //         }

// //         const json = await res.json();
// //         const list = Array.isArray(json.data) ? json.data : [];

// //         const ac = normalizeCampus(adminCampus);

// //         const filtered = list.filter((s) => {
// //           const sc = normalizeCampus(s.campus || s.campusName);
// //           return sc === ac || sc.includes(ac) || ac.includes(sc);
// //         });

// //         const mapped = filtered.map((s) => ({
// //           id: s.stud_Assistance_id || s.id,
// //           name: s.name || `${s.first_name || ""} ${s.last_name || ""}`.trim(),
// //           email: s.user?.email || s.email || "",
// //           campus: s.campus || s.campusName || "",
// //         }));

// //         setStudents(mapped);
// //       } catch (err) {
// //         console.error("[NotificationPage] Error loading students:", err);
// //         setStudents([]);
// //       } finally {
// //         setLoadingStudents(false);
// //       }
// //     };

// //     fetchStudents();
// //   }, [adminCampus]);

// //   // ====== load existing adminNotifications from localStorage ======
// //   const reloadLocalAdminNotifications = useCallback(() => {
// //     const all =
// //       JSON.parse(localStorage.getItem("adminNotifications") || "[]") || [];
// //     const visible = all.filter((n) =>
// //       notificationBelongsToCampus(n, adminCampus)
// //     );
// //     setLoginNotifications(visible.filter((n) => n.type === "shift-exchange"));
// //     setOtherNotifications(visible.filter((n) => n.type !== "shift-exchange"));
// //   }, [adminCampus]);

// //   // ====== fetch all shift exchanges from backend, convert & merge ======
// //   const fetchAndMergeShiftExchanges = useCallback(async () => {
// //     setLoading(true);
// //     setStatusMsg("");
// //     try {
// //       const res = await fetch(`${API_BASE_URL}/shift-exchanges/all`, {
// //         method: "GET",
// //         headers: getAuthHeaders(),
// //         credentials: "include",
// //       });

// //       if (!res.ok) {
// //         console.warn(
// //           "[NotificationPage] Failed to fetch exchanges:",
// //           res.status
// //         );
// //         setStatusMsg("Failed to fetch shift exchanges from backend.");
// //         return;
// //       }

// //       const json = await res.json();
// //       const items = Array.isArray(json.data) ? json.data : [];

// //       const converted = items
// //         .map(exchangeToAdminNotif)
// //         .filter((n) => notificationBelongsToCampus(n, adminCampus));

// //       const existing =
// //         JSON.parse(localStorage.getItem("adminNotifications") || "[]") || [];

// //       const existingKeys = new Set(existing.map((e) => e.id));
// //       const newItems = converted.filter((ci) => !existingKeys.has(ci.id));

// //       if (newItems.length > 0) {
// //         const merged = [...newItems, ...existing];
// //         localStorage.setItem("adminNotifications", JSON.stringify(merged));
// //         try {
// //           window.dispatchEvent(
// //             new StorageEvent("storage", { key: "adminNotifications" })
// //           );
// //         } catch (err) {
// //           // ignore if StorageEvent cannot be constructed
// //         }
// //       }

// //       reloadLocalAdminNotifications();
// //     } catch (err) {
// //       console.error(
// //         "[NotificationPage] fetchAndMergeShiftExchanges error:",
// //         err
// //       );
// //       setStatusMsg("Error loading shift exchanges.");
// //     } finally {
// //       setLoading(false);
// //     }
// //   }, [adminCampus, reloadLocalAdminNotifications]);

// //   // ====== initial load ======
// //   useEffect(() => {
// //     reloadLocalAdminNotifications();
// //     fetchAndMergeShiftExchanges();

// //     const onStorage = (e) => {
// //       if (e.key === "adminNotifications") {
// //         reloadLocalAdminNotifications();
// //       }
// //     };
// //     window.addEventListener("storage", onStorage);
// //     return () => window.removeEventListener("storage", onStorage);
// //   }, [adminCampus, fetchAndMergeShiftExchanges, reloadLocalAdminNotifications]);

// //   // ====== mark / clear notifications ======
// //   const markAsRead = (id) => {
// //     const all =
// //       JSON.parse(localStorage.getItem("adminNotifications") || "[]") || [];
// //     const updated = all.map((n) => (n.id === id ? { ...n, read: true } : n));
// //     localStorage.setItem("adminNotifications", JSON.stringify(updated));
// //     reloadLocalAdminNotifications();
// //     setStatusMsg("");
// //   };

// //   const clearAllForCampus = () => {
// //     const all =
// //       JSON.parse(localStorage.getItem("adminNotifications") || "[]") || [];
// //     const remaining = all.filter(
// //       (n) => !notificationBelongsToCampus(n, adminCampus)
// //     );
// //     localStorage.setItem("adminNotifications", JSON.stringify(remaining));
// //     reloadLocalAdminNotifications();
// //     setStatusMsg("Cleared notifications for this campus.");
// //     try {
// //       window.dispatchEvent(
// //         new StorageEvent("storage", { key: "adminNotifications" })
// //       );
// //     } catch {}
// //   };

// //   const unreadCount =
// //     loginNotifications.filter((n) => !n.read).length +
// //     otherNotifications.filter((n) => !n.read).length;

// //   const handleBack = () => window.history.back();

// //   // ====== select students & send manual notification ======
// //   const handleStudentSelect = (studentId) => {
// //     setSelectedStudents((prev) =>
// //       prev.includes(studentId)
// //         ? prev.filter((id) => id !== studentId)
// //         : [...prev, studentId]
// //     );
// //   };

// //   const handleSelectAll = () => {
// //     if (selectedStudents.length === students.length) {
// //       setSelectedStudents([]);
// //     } else {
// //       setSelectedStudents(students.map((s) => s.id));
// //     }
// //   };

// //   const handleSendNotification = async (e) => {
// //     e.preventDefault();
// //     if (!subject || !manualMessage) {
// //       setStatusMsg("Please fill subject and message.");
// //       return;
// //     }
// //     if (selectedStudents.length === 0) {
// //       setStatusMsg("Please select at least one student.");
// //       return;
// //     }

// //     setIsSending(true);
// //     try {
// //       const newNotifications = selectedStudents.map((id) => {
// //         const student = students.find((s) => s.id === id);
// //         return {
// //           id: `manual-${Date.now()}-${id}`,
// //           type: "manual-admin",
// //           subject,
// //           message: manualMessage,
// //           studentEmail: student?.email || "",
// //           studentCampus: adminCampus,
// //           timestamp: new Date().toISOString(),
// //           read: false,
// //         };
// //       });

// //       const existingStudentNotifs =
// //         JSON.parse(localStorage.getItem("studentNotifications") || "[]") || [];
// //       localStorage.setItem(
// //         "studentNotifications",
// //         JSON.stringify([...newNotifications, ...existingStudentNotifs])
// //       );

// //       setSubject("");
// //       setManualMessage("");
// //       setSelectedStudents([]);
// //       setStatusMsg(
// //         `✅ Notification sent to ${newNotifications.length} student(s).`
// //       );
// //     } catch (err) {
// //       console.error("Failed to send manual notifications:", err);
// //       setStatusMsg("Failed to send notifications.");
// //     } finally {
// //       setIsSending(false);
// //     }
// //   };

// //   return (
// //     <div className="notification-page">
// //       {/* Header */}
// //       <div className="page-header">
// //         <button className="back-button" onClick={handleBack}>
// //           <ArrowLeft size={20} />
// //         </button>
// //         <div>
// //           <h1>Admin Notifications</h1>
// //           <p className="campus-label">
// //             Campus: <strong>{adminCampus || "Unknown"}</strong>
// //           </p>
// //         </div>
// //         <div style={{ marginLeft: "auto", alignSelf: "center" }}>
// //           <span style={{ marginRight: 8 }}>
// //             <Bell size={18} /> Unread: {unreadCount}
// //           </span>
// //         </div>
// //       </div>

// //       {/* Shift Exchange Alerts */}
// //       <div className="login-notifications">
// //         <div className="section-header">
// //           <h2>
// //             <Bell size={20} /> Shift Exchange Alerts
// //           </h2>
// //           {loginNotifications.length > 0 && (
// //             <button className="clear-btn" onClick={clearAllForCampus}>
// //               <Trash2 size={18} /> Clear All
// //             </button>
// //           )}
// //         </div>

// //         {loading && (
// //           <p className="empty-msg">
// //             Loading shift exchange notifications…
// //           </p>
// //         )}
// //         {!loading &&
// //           loginNotifications.length === 0 &&
// //           !statusMsg && (
// //             <p className="empty-msg">
// //               No shift exchange notifications for this campus yet.
// //             </p>
// //           )}

// //         {!loading && loginNotifications.length > 0 && (
// //           <ul className="notification-list">
// //             {loginNotifications
// //               .sort(
// //                 (a, b) =>
// //                   new Date(b.createdAt).getTime() -
// //                   new Date(a.createdAt).getTime()
// //               )
// //               .map((note) => (
// //                 <li
// //                   key={note.id}
// //                   className={`notification-item ${
// //                     note.read ? "read" : "unread"
// //                   }`}
// //                 >
// //                   <div className="notif-content">
// //                     <User size={18} className="notif-icon" />
// //                     <div>
// //                       <p className="notif-message">{note.message}</p>
// //                       <span className="notif-time">
// //                         {formatDateTime(note.createdAt)}
// //                       </span>
// //                       {note.studentCampus && (
// //                         <span className="notif-campus">
// //                           {" "}
// //                           Campus: {note.studentCampus}{" "}
// //                         </span>
// //                       )}
// //                     </div>
// //                   </div>

// //                   {!note.read && (
// //                     <button
// //                       className="mark-read-btn"
// //                       onClick={() => markAsRead(note.id)}
// //                     >
// //                       Mark as read
// //                     </button>
// //                   )}
// //                 </li>
// //               ))}
// //           </ul>
// //         )}
// //       </div>

// //       {/* Send Notification Form (admin → students) */}
// //       <form onSubmit={handleSendNotification} className="notification-form">
// //         <h2 className="form-heading">
// //           <Send size={18} /> Send Notification
// //         </h2>

// //         <div className="form-group">
// //           <label htmlFor="subject">Subject</label>
// //           <input
// //             id="subject"
// //             type="text"
// //             placeholder="Enter notification subject..."
// //             value={subject}
// //             onChange={(e) => setSubject(e.target.value)}
// //             required
// //           />
// //         </div>

// //         <div className="form-group">
// //           <label htmlFor="message">Message</label>
// //           <textarea
// //             id="message"
// //             placeholder="Enter your notification message..."
// //             value={manualMessage}
// //             onChange={(e) => setManualMessage(e.target.value)}
// //             rows="6"
// //             required
// //           />
// //         </div>

// //         <div className="form-group">
// //           <label>
// //             Select Students ({adminCampus || "All Campuses"})
// //           </label>
// //           <div className="student-selector">
// //             <div className="selector-header">
// //               <input
// //                 type="checkbox"
// //                 checked={
// //                   students.length > 0 &&
// //                   selectedStudents.length === students.length
// //                 }
// //                 onChange={handleSelectAll}
// //                 disabled={students.length === 0}
// //               />{" "}
// //               {loadingStudents
// //                 ? "Loading students..."
// //                 : `Select All (${selectedStudents.length}/${students.length})`}
// //             </div>
// //             <div className="student-list">
// //               {!loadingStudents && students.length === 0 && (
// //                 <p className="empty-msg">
// //                   No students found for this campus.
// //                 </p>
// //               )}
// //               {students.map((student) => (
// //                 <div key={student.id} className="student-item">
// //                   <input
// //                     type="checkbox"
// //                     checked={selectedStudents.includes(student.id)}
// //                     onChange={() => handleStudentSelect(student.id)}
// //                   />
// //                   <span>
// //                     {student.name || "Unnamed"} (
// //                     {student.email || "no email"})
// //                   </span>
// //                 </div>
// //               ))}
// //             </div>
// //           </div>
// //         </div>

// //         <button
// //           type="submit"
// //           className="send-notification-btn"
// //           disabled={isSending || students.length === 0}
// //         >
// //           {isSending ? (
// //             <>
// //               <span className="loading-spinner" /> Sending...
// //             </>
// //           ) : (
// //             <>
// //               <Send size={20} /> Send Notification
// //             </>
// //           )}
// //         </button>
// //       </form>

// //       {statusMsg && (
// //         <div
// //           className={`status-message ${
// //             statusMsg.startsWith("✅") ? "success" : "error"
// //           }`}
// //         >
// //           {statusMsg}
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // export default NotificationPage;

















// // // src/pages/StudentNotifications.jsx
// // import React, { useEffect, useState, useCallback } from "react";
// // import { ArrowLeft, Bell, User, Clock, MapPin } from "lucide-react";
// // import "../styles/NotificationPage.scss";

// // const API_BASE_URL = "http://localhost:3100/api/v1";

// // /* ---------- helpers ---------- */
// // const normalizeCampus = (c) => (c || "").toString().trim().toUpperCase();

// // const getStoredToken = () =>
// //   localStorage.getItem("token") ||
// //   localStorage.getItem("accessToken") ||
// //   localStorage.getItem("jwt") ||
// //   localStorage.getItem("authToken");

// // const getAuthHeaders = () => {
// //   const token = getStoredToken();
// //   return {
// //     "Content-Type": "application/json",
// //     ...(token ? { Authorization: `Bearer ${token}` } : {}),
// //   };
// // };

// // const formatDateTime = (isoOrStr) => {
// //   if (!isoOrStr) return "";
// //   const d = new Date(isoOrStr);
// //   if (Number.isNaN(d.getTime())) return isoOrStr;
// //   return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], {
// //     hour: "2-digit",
// //     minute: "2-digit",
// //   })}`;
// // };

// // const getCurrentAssistant = () => {
// //   try {
// //     const raw =
// //       JSON.parse(localStorage.getItem("user") || "null") ||
// //       JSON.parse(localStorage.getItem("currentUser") || "null") ||
// //       {};

// //     const id =
// //       raw.stud_Assistance_id || raw.assistantId || raw.id || raw.userId;
// //     const campus =
// //       raw.campus || raw.campusName || raw.adminCampus || localStorage.getItem("campus") || "";
// //     const name =
// //       raw.name ||
// //       raw.fullName ||
// //       `${raw.first_name || ""} ${raw.last_name || ""}`.trim() ||
// //       "You";

// //     return {
// //       id: id ? parseInt(id, 10) : null,
// //       campus: normalizeCampus(campus),
// //       name,
// //     };
// //   } catch {
// //     return { id: null, campus: "", name: "You" };
// //   }
// // };

// // /**
// //  * Build a notification from /shift-exchanges/my-exchanges item
// //  */
// // const myExchangeToNotif = (ex, myId) => {
// //   const status = ex.shift_Exchange_status || "PENDING";
// //   const shift = ex.shifts;
// //   const dateStr = shift?.shift_date ? formatDateTime(shift.shift_date) : "";
// //   const time =
// //     shift?.start_time && shift?.end_time
// //       ? `${formatDateTime(shift.start_time)} – ${formatDateTime(
// //           shift.end_time
// //         )}`
// //       : "";
// //   const locationName =
// //     ex.shifts?.schedule?.location?.name ||
// //     ex.shifts?.schedule?.name ||
// //     "iCenter";

// //   const requesterName = ex.requester?.name || "Unknown";
// //   const accepterName = ex.accepter?.name || "Unknown";

// //   let message;

// //   if (ex.requester_id === myId) {
// //     // I am the one who requested
// //     if (status === "PENDING") {
// //       message = `You requested a shift exchange for ${dateStr} at ${locationName}. Waiting for response.`;
// //     } else if (status === "ACCEPTED") {
// //       message = `Your shift exchange for ${dateStr} at ${locationName} was ACCEPTED by ${accepterName}.`;
// //     } else if (status === "REJECTED") {
// //       message = `Your shift exchange for ${dateStr} at ${locationName} was REJECTED by ${accepterName}.`;
// //     } else {
// //       message = `Your shift exchange for ${dateStr} at ${locationName} is ${status}.`;
// //     }
// //   } else if (ex.accepter_id === myId) {
// //     // I am the one who accepted/rejected
// //     if (status === "ACCEPTED") {
// //       message = `You ACCEPTED a shift exchange from ${requesterName} for ${dateStr} at ${locationName}.`;
// //     } else if (status === "REJECTED") {
// //       message = `You REJECTED a shift exchange from ${requesterName} for ${dateStr} at ${locationName}.`;
// //     } else {
// //       message = `You responded with status ${status} to a shift exchange from ${requesterName} for ${dateStr} at ${locationName}.`;
// //     }
// //   } else {
// //     // just in case
// //     message = `Shift exchange for ${dateStr} at ${locationName} – status ${status}.`;
// //   }

// //   if (ex.reason) {
// //     const r = String(ex.reason || "").trim();
// //     if (r) message += ` Reason: ${r}`;
// //   }

// //   return {
// //     id: `my-${ex.exchange_id}-${status}`,
// //     type: "shift-exchange",
// //     message,
// //     status,
// //     createdAt: ex.created_Date || ex.createdAt || new Date().toISOString(),
// //     read: false,
// //   };
// // };

// // /**
// //  * Build notifications from /shift-exchanges/pending item
// //  * (requests that I can accept)
// //  */
// // const pendingToNotif = (ex) => {
// //   const shift = ex.shifts;
// //   const dateStr = shift?.shift_date ? formatDateTime(shift.shift_date) : "";
// //   const locationName =
// //     shift?.schedule?.location?.name ||
// //     shift?.schedule?.name ||
// //     "iCenter";
// //   const requesterName = ex.requester?.name || "Unknown";

// //   let message = `${requesterName} requested a shift exchange for ${dateStr} at ${locationName}. You can accept or decline this request.`;

// //   if (ex.reason) {
// //     const r = String(ex.reason || "").trim();
// //     if (r) message += ` Reason: ${r}`;
// //   }

// //   return {
// //     id: `pending-${ex.exchange_id}`,
// //     type: "shift-exchange",
// //     message,
// //     status: "PENDING",
// //     createdAt: ex.created_Date || ex.createdAt || new Date().toISOString(),
// //     read: false,
// //   };
// // };

// // function StudentNotifications() {
// //   const [assistant, setAssistant] = useState(getCurrentAssistant());
// //   const [campus, setCampus] = useState("");
// //   const [exchangeNotifs, setExchangeNotifs] = useState([]); // my + pending
// //   const [localOnlyNotifs, setLocalOnlyNotifs] = useState([]); // things created by ShiftExchange.jsx via addStudentNotification
// //   const [loading, setLoading] = useState(false);
// //   const [statusMsg, setStatusMsg] = useState("");

// //   // read campus from assistant info
// //   useEffect(() => {
// //     setCampus(assistant.campus);
// //   }, [assistant]);

// //   /* ---- localStorage <-> state sync for studentNotifications ---- */
// //   const reloadLocalStudentNotifications = useCallback(() => {
// //     const all =
// //       JSON.parse(localStorage.getItem("studentNotifications") || "[]") || [];
// //     setLocalOnlyNotifs(all);
// //   }, []);

// //   const writeStudentNotifications = useCallback((items) => {
// //     localStorage.setItem("studentNotifications", JSON.stringify(items));
// //     try {
// //       window.dispatchEvent(
// //         new StorageEvent("storage", { key: "studentNotifications" })
// //       );
// //     } catch {
// //       // ignore
// //     }
// //   }, []);

// //   /* ---- Fetch my exchanges & pending from backend ---- */
// //   const fetchExchangesFromBackend = useCallback(async () => {
// //     if (!assistant.id) {
// //       setStatusMsg("Unable to determine current assistant ID.");
// //       return;
// //     }

// //     setLoading(true);
// //     setStatusMsg("");

// //     try {
// //       // 1. my exchanges (requests I made or responded to)
// //       const resMy = await fetch(
// //         `${API_BASE_URL}/shift-exchanges/my-exchanges`,
// //         {
// //           method: "GET",
// //           headers: getAuthHeaders(),
// //           credentials: "include",
// //         }
// //       );

// //       if (resMy.status === 403 || resMy.status === 401) {
// //         console.warn(
// //           "[StudentNotifications] my-exchanges unauthorized",
// //           resMy.status
// //         );
// //       }

// //       const jsonMy = resMy.ok ? await resMy.json() : { data: [] };
// //       const listMy = Array.isArray(jsonMy.data) ? jsonMy.data : [];

// //       const myNotifs = listMy.map((ex) => myExchangeToNotif(ex, assistant.id));

// //       // 2. pending requests I can respond to
// //       const resPending = await fetch(
// //         `${API_BASE_URL}/shift-exchanges/pending`,
// //         {
// //           method: "GET",
// //           headers: getAuthHeaders(),
// //           credentials: "include",
// //         }
// //       );

// //       if (resPending.status === 403 || resPending.status === 401) {
// //         console.warn(
// //           "[StudentNotifications] pending unauthorized",
// //           resPending.status
// //         );
// //       }

// //       const jsonPending = resPending.ok ? await resPending.json() : { data: [] };
// //       const listPending = Array.isArray(jsonPending.data)
// //         ? jsonPending.data
// //         : [];

// //       const pendingNotifs = listPending.map(pendingToNotif);

// //       const combined = [...pendingNotifs, ...myNotifs];

// //       // merge with existing studentNotifications in localStorage
// //       const existing =
// //         JSON.parse(localStorage.getItem("studentNotifications") || "[]") || [];

// //       const existingIds = new Set(existing.map((n) => n.id));
// //       const newOnes = combined.filter((n) => !existingIds.has(n.id));

// //       const merged = [...newOnes, ...existing];

// //       // sort newest first
// //       merged.sort(
// //         (a, b) =>
// //           new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
// //       );

// //       setExchangeNotifs(combined);
// //       writeStudentNotifications(merged);
// //       reloadLocalStudentNotifications();
// //     } catch (err) {
// //       console.error("[StudentNotifications] fetch error:", err);
// //       setStatusMsg("Failed to fetch shift exchanges from backend.");
// //     } finally {
// //       setLoading(false);
// //     }
// //   }, [assistant.id, reloadLocalStudentNotifications, writeStudentNotifications]);

// //   // initial load + when assistant changes
// //   useEffect(() => {
// //     reloadLocalStudentNotifications();
// //     fetchExchangesFromBackend();
// //   }, [assistant.id, fetchExchangesFromBackend, reloadLocalStudentNotifications]);

// //   /* ---- Mark as read / Clear ---- */
// //   const markAsRead = (id) => {
// //     const all =
// //       JSON.parse(localStorage.getItem("studentNotifications") || "[]") || [];
// //     const updated = all.map((n) => (n.id === id ? { ...n, read: true } : n));
// //     writeStudentNotifications(updated);
// //     reloadLocalStudentNotifications();
// //   };

// //   const clearAll = () => {
// //     writeStudentNotifications([]);
// //     reloadLocalStudentNotifications();
// //     setStatusMsg("Cleared your notifications.");
// //   };

// //   const unreadCount =
// //     (localOnlyNotifs || []).filter((n) => !n.read).length;

// //   const handleBack = () => window.history.back();

// //   /* ---- combined view: backend-derived + local-only notifications ---- */
// //   const allNotifications = (() => {
// //     const map = new Map();
// //     [...exchangeNotifs, ...localOnlyNotifs].forEach((n) => {
// //       map.set(n.id, n);
// //     });
// //     return Array.from(map.values()).sort(
// //       (a, b) =>
// //         new Date(b.createdAt || b.timestamp).getTime() -
// //         new Date(a.createdAt || a.timestamp).getTime()
// //     );
// //   })();

// //   return (
// //     <div className="notification-page">
// //       {/* Header */}
// //       <div className="page-header">
// //         <button className="back-button" onClick={handleBack}>
// //           <ArrowLeft size={20} />
// //         </button>
// //         <div>
// //           <h1>Student Notifications</h1>
// //           <p className="campus-label">
// //             Campus: <strong>{campus || "Unknown"}</strong>
// //           </p>
// //         </div>
// //         <div style={{ marginLeft: "auto", alignSelf: "center" }}>
// //           <Bell size={18} style={{ marginRight: 6 }} />
// //           <span>Unread: {unreadCount}</span>
// //         </div>
// //       </div>

// //       {/* Shift Exchange Alerts */}
// //       <div className="login-notifications">
// //         <div className="section-header">
// //           <h2>
// //             <Bell size={20} /> Shift Exchange Alerts
// //           </h2>
// //           {allNotifications.length > 0 && (
// //             <button className="clear-btn" onClick={clearAll}>
// //               Clear All
// //             </button>
// //           )}
// //         </div>

// //         {loading && (
// //           <p className="empty-msg">Loading your shift exchange notifications…</p>
// //         )}

// //         {!loading && allNotifications.length === 0 && !statusMsg && (
// //           <p className="empty-msg">
// //             You have no shift exchange notifications yet.
// //           </p>
// //         )}

// //         {!loading && allNotifications.length > 0 && (
// //           <ul className="notification-list">
// //             {allNotifications.map((note) => (
// //               <li
// //                 key={note.id}
// //                 className={`notification-item ${
// //                   note.read ? "read" : "unread"
// //                 }`}
// //               >
// //                 <div className="notif-content">
// //                   <User size={18} className="notif-icon" />
// //                   <div>
// //                     <p className="notif-message">{note.message}</p>
// //                     <span className="notif-time">
// //                       {formatDateTime(note.createdAt || note.timestamp)}
// //                     </span>
// //                   </div>
// //                 </div>

// //                 {!note.read && (
// //                   <button
// //                     className="mark-read-btn"
// //                     onClick={() => markAsRead(note.id)}
// //                   >
// //                     Mark as read
// //                   </button>
// //                 )}
// //               </li>
// //             ))}
// //           </ul>
// //         )}
// //       </div>

// //       {statusMsg && (
// //         <div
// //           className={`status-message ${
// //             statusMsg.startsWith("Failed") ? "error" : "success"
// //           }`}
// //         >
// //           {statusMsg}
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // export default StudentNotifications;























// // src/pages/StudentNotifications.jsx
// import React, { useEffect, useState, useCallback } from "react";
// import { ArrowLeft, Bell, User, Clock, MapPin } from "lucide-react";
// import "../styles/NotificationPage.scss";

// const API_BASE_URL = "http://localhost:3100/api/v1";

// /* ---------- helpers ---------- */
// const normalizeCampus = (c) => (c || "").toString().trim().toUpperCase();

// const getStoredToken = () =>
//   localStorage.getItem("token") ||
//   localStorage.getItem("accessToken") ||
//   localStorage.getItem("jwt") ||
//   localStorage.getItem("authToken");

// const getAuthHeaders = () => {
//   const token = getStoredToken();
//   return {
//     "Content-Type": "application/json",
//     ...(token ? { Authorization: `Bearer ${token}` } : {}),
//   };
// };

// const formatDateTime = (isoOrStr) => {
//   if (!isoOrStr) return "";
//   const d = new Date(isoOrStr);
//   if (Number.isNaN(d.getTime())) return isoOrStr;
//   return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], {
//     hour: "2-digit",
//     minute: "2-digit",
//   })}`;
// };

// const getCurrentAssistant = () => {
//   try {
//     const raw =
//       JSON.parse(localStorage.getItem("user") || "null") ||
//       JSON.parse(localStorage.getItem("currentUser") || "null") ||
//       {};

//     const id =
//       raw.stud_Assistance_id || raw.assistantId || raw.id || raw.userId;
//     const campus =
//       raw.campus ||
//       raw.campusName ||
//       raw.adminCampus ||
//       localStorage.getItem("campus") ||
//       "";
//     const name =
//       raw.name ||
//       raw.fullName ||
//       `${raw.first_name || ""} ${raw.last_name || ""}`.trim() ||
//       "You";

//     return {
//       id: id ? parseInt(id, 10) : null,
//       campus: normalizeCampus(campus),
//       name,
//     };
//   } catch {
//     return { id: null, campus: "", name: "You" };
//   }
// };

// /**
//  * Safely get a numeric timestamp for sorting (newest first)
//  */
// const getTimeValue = (note) => {
//   const raw =
//     note.createdAt ||
//     note.timestamp ||
//     note.created_at ||
//     note.time ||
//     null;

//   if (raw) {
//     const d = new Date(raw);
//     if (!Number.isNaN(d.getTime())) return d.getTime();
//   }

//   // fallback: if id is a numeric timestamp (e.g. Date.now())
//   if (typeof note.id === "number") return note.id;
//   if (typeof note.id === "string" && /^\d+$/.test(note.id))
//     return parseInt(note.id, 10);

//   return 0;
// };

// /**
//  * Build a notification from /shift-exchanges/my-exchanges item
//  */
// const myExchangeToNotif = (ex, myId) => {
//   const status = ex.shift_Exchange_status || "PENDING";
//   const shift = ex.shifts;
//   const dateStr = shift?.shift_date ? formatDateTime(shift.shift_date) : "";
//   const time =
//     shift?.start_time && shift?.end_time
//       ? `${formatDateTime(shift.start_time)} – ${formatDateTime(
//           shift.end_time
//         )}`
//       : "";
//   const locationName =
//     ex.shifts?.schedule?.location?.name ||
//     ex.shifts?.schedule?.name ||
//     "iCenter";

//   const requesterName = ex.requester?.name || "Unknown";
//   const accepterName = ex.accepter?.name || "Unknown";

//   let message;

//   if (ex.requester_id === myId) {
//     // I am the one who requested
//     if (status === "PENDING") {
//       message = `You requested a shift exchange for ${dateStr} at ${locationName}. Waiting for response.`;
//     } else if (status === "ACCEPTED") {
//       message = `Your shift exchange for ${dateStr} at ${locationName} was ACCEPTED by ${accepterName}.`;
//     } else if (status === "REJECTED") {
//       message = `Your shift exchange for ${dateStr} at ${locationName} was REJECTED by ${accepterName}.`;
//     } else {
//       message = `Your shift exchange for ${dateStr} at ${locationName} is ${status}.`;
//     }
//   } else if (ex.accepter_id === myId) {
//     // I am the one who accepted/rejected
//     if (status === "ACCEPTED") {
//       message = `You ACCEPTED a shift exchange from ${requesterName} for ${dateStr} at ${locationName}.`;
//     } else if (status === "REJECTED") {
//       message = `You REJECTED a shift exchange from ${requesterName} for ${dateStr} at ${locationName}.`;
//     } else {
//       message = `You responded with status ${status} to a shift exchange from ${requesterName} for ${dateStr} at ${locationName}.`;
//     }
//   } else {
//     // just in case
//     message = `Shift exchange for ${dateStr} at ${locationName} – status ${status}.`;
//   }

//   if (ex.reason) {
//     const r = String(ex.reason || "").trim();
//     if (r) message += ` Reason: ${r}`;
//   }

//   return {
//     id: `my-${ex.exchange_id}-${status}`,
//     type: "shift-exchange",
//     message,
//     status,
//     createdAt: ex.created_Date || ex.createdAt || new Date().toISOString(),
//     read: false,
//   };
// };

// /**
//  * Build notifications from /shift-exchanges/pending item
//  * (requests that I can accept)
//  */
// const pendingToNotif = (ex) => {
//   const shift = ex.shifts;
//   const dateStr = shift?.shift_date ? formatDateTime(shift.shift_date) : "";
//   const locationName =
//     shift?.schedule?.location?.name || shift?.schedule?.name || "iCenter";
//   const requesterName = ex.requester?.name || "Unknown";

//   let message = `${requesterName} requested a shift exchange for ${dateStr} at ${locationName}. You can accept or decline this request.`;

//   if (ex.reason) {
//     const r = String(ex.reason || "").trim();
//     if (r) message += ` Reason: ${r}`;
//   }

//   return {
//     id: `pending-${ex.exchange_id}`,
//     type: "shift-exchange",
//     message,
//     status: "PENDING",
//     createdAt: ex.created_Date || ex.createdAt || new Date().toISOString(),
//     read: false,
//   };
// };

// function StudentNotifications() {
//   const [assistant, setAssistant] = useState(getCurrentAssistant());
//   const [campus, setCampus] = useState("");
//   const [exchangeNotifs, setExchangeNotifs] = useState([]); // my + pending
//   const [localOnlyNotifs, setLocalOnlyNotifs] = useState([]); // from localStorage
//   const [loading, setLoading] = useState(false);
//   const [statusMsg, setStatusMsg] = useState("");

//   // read campus from assistant info
//   useEffect(() => {
//     setCampus(assistant.campus);
//   }, [assistant]);

//   /* ---- localStorage <-> state sync for studentNotifications ---- */
//   const reloadLocalStudentNotifications = useCallback(() => {
//     const all =
//       JSON.parse(localStorage.getItem("studentNotifications") || "[]") || [];
//     setLocalOnlyNotifs(all);
//   }, []);

//   const writeStudentNotifications = useCallback((items) => {
//     localStorage.setItem("studentNotifications", JSON.stringify(items));
//     try {
//       window.dispatchEvent(
//         new StorageEvent("storage", { key: "studentNotifications" })
//       );
//     } catch {
//       // ignore
//     }
//   }, []);

//   /* ---- Fetch my exchanges & pending from backend ---- */
//   const fetchExchangesFromBackend = useCallback(async () => {
//     if (!assistant.id) {
//       setStatusMsg("Unable to determine current assistant ID.");
//       return;
//     }

//     setLoading(true);
//     setStatusMsg("");

//     try {
//       // 1. my exchanges (requests I made or responded to)
//       const resMy = await fetch(
//         `${API_BASE_URL}/shift-exchanges/my-exchanges`,
//         {
//           method: "GET",
//           headers: getAuthHeaders(),
//           credentials: "include",
//         }
//       );

//       if (resMy.status === 403 || resMy.status === 401) {
//         console.warn(
//           "[StudentNotifications] my-exchanges unauthorized",
//           resMy.status
//         );
//       }

//       const jsonMy = resMy.ok ? await resMy.json() : { data: [] };
//       const listMy = Array.isArray(jsonMy.data) ? jsonMy.data : [];

//       const myNotifs = listMy.map((ex) => myExchangeToNotif(ex, assistant.id));

//       // 2. pending requests I can respond to
//       const resPending = await fetch(
//         `${API_BASE_URL}/shift-exchanges/pending`,
//         {
//           method: "GET",
//           headers: getAuthHeaders(),
//           credentials: "include",
//         }
//       );

//       if (resPending.status === 403 || resPending.status === 401) {
//         console.warn(
//           "[StudentNotifications] pending unauthorized",
//           resPending.status
//         );
//       }

//       const jsonPending = resPending.ok ? await resPending.json() : { data: [] };
//       const listPending = Array.isArray(jsonPending.data)
//         ? jsonPending.data
//         : [];

//       const pendingNotifs = listPending.map(pendingToNotif);

//       const combined = [...pendingNotifs, ...myNotifs];

//       // merge with existing studentNotifications in localStorage
//       const existing =
//         JSON.parse(localStorage.getItem("studentNotifications") || "[]") || [];

//       const existingIds = new Set(existing.map((n) => n.id));
//       const newOnes = combined.filter((n) => !existingIds.has(n.id));

//       const merged = [...newOnes, ...existing];

//       // sort newest first using safe time helper
//       merged.sort((a, b) => getTimeValue(b) - getTimeValue(a));

//       setExchangeNotifs(combined);
//       writeStudentNotifications(merged);
//       reloadLocalStudentNotifications();
//     } catch (err) {
//       console.error("[StudentNotifications] fetch error:", err);
//       setStatusMsg("Failed to fetch shift exchanges from backend.");
//     } finally {
//       setLoading(false);
//     }
//   }, [assistant.id, reloadLocalStudentNotifications, writeStudentNotifications]);

//   // initial load + when assistant changes
//   useEffect(() => {
//     reloadLocalStudentNotifications();
//     fetchExchangesFromBackend();
//   }, [assistant.id, fetchExchangesFromBackend, reloadLocalStudentNotifications]);

//   /* ---- Mark as read / Clear ---- */
//   const markAsRead = (id) => {
//     const all =
//       JSON.parse(localStorage.getItem("studentNotifications") || "[]") || [];
//     const updated = all.map((n) => (n.id === id ? { ...n, read: true } : n));
//     writeStudentNotifications(updated);
//     reloadLocalStudentNotifications();
//   };

//   const clearAll = () => {
//     writeStudentNotifications([]);
//     reloadLocalStudentNotifications();
//     setStatusMsg("Cleared your notifications.");
//   };

//   const unreadCount = (localOnlyNotifs || []).filter((n) => !n.read).length;

//   const handleBack = () => window.history.back();

//   /* ---- combined view: backend-derived + local-only notifications ---- */
//   const allNotifications = (() => {
//     const map = new Map();
//     [...exchangeNotifs, ...localOnlyNotifs].forEach((n) => {
//       map.set(n.id, n);
//     });

//     return Array.from(map.values()).sort(
//       (a, b) => getTimeValue(b) - getTimeValue(a)
//     );
//   })();

//   return (
//     <div className="notification-page">
//       {/* Header */}
//       <div className="page-header">
//         <button className="back-button" onClick={handleBack}>
//           <ArrowLeft size={20} />
//         </button>
//         <div>
//           <h1>Student Notifications</h1>
//           <p className="campus-label">
//             Campus: <strong>{campus || "Unknown"}</strong>
//           </p>
//         </div>
//         <div style={{ marginLeft: "auto", alignSelf: "center" }}>
//           <Bell size={18} style={{ marginRight: 6 }} />
//           <span>Unread: {unreadCount}</span>
//         </div>
//       </div>

//       {/* Shift Exchange Alerts */}
//       <div className="login-notifications">
//         <div className="section-header">
//           <h2>
//             <Bell size={20} /> Shift Exchange Alerts
//           </h2>
//           {allNotifications.length > 0 && (
//             <button className="clear-btn" onClick={clearAll}>
//               Clear All
//             </button>
//           )}
//         </div>

//         {loading && (
//           <p className="empty-msg">Loading your shift exchange notifications…</p>
//         )}

//         {!loading && allNotifications.length === 0 && !statusMsg && (
//           <p className="empty-msg">
//             You have no shift exchange notifications yet.
//           </p>
//         )}

//         {!loading && allNotifications.length > 0 && (
//           <ul className="notification-list">
//             {allNotifications.map((note) => (
//               <li
//                 key={note.id}
//                 className={`notification-item ${
//                   note.read ? "read" : "unread"
//                 }`}
//               >
//                 <div className="notif-content">
//                   <User size={18} className="notif-icon" />
//                   <div>
//                     <p className="notif-message">{note.message}</p>
//                     <span className="notif-time">
//                       {formatDateTime(note.createdAt || note.timestamp)}
//                     </span>
//                   </div>
//                 </div>

//                 {!note.read && (
//                   <button
//                     className="mark-read-btn"
//                     onClick={() => markAsRead(note.id)}
//                   >
//                     Mark as read
//                   </button>
//                 )}
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>

//       {statusMsg && (
//         <div
//           className={`status-message ${
//             statusMsg.startsWith("Failed") ? "error" : "success"
//           }`}
//         >
//           {statusMsg}
//         </div>
//       )}
//     </div>
//   );
// }

// export default StudentNotifications;


















// // src/pages/StudentNotifications.jsx
// import React, { useEffect, useState, useCallback } from "react";
// import { ArrowLeft, Bell, User } from "lucide-react";
// import "../styles/NotificationPage.scss";

// const API_BASE_URL = "http://localhost:3100/api/v1";

// /* ---------- helpers ---------- */
// const normalizeCampus = (c) => (c || "").toString().trim().toUpperCase();

// const getStoredToken = () =>
//   localStorage.getItem("token") ||
//   localStorage.getItem("accessToken") ||
//   localStorage.getItem("jwt") ||
//   localStorage.getItem("authToken");

// const getAuthHeaders = () => {
//   const token = getStoredToken();
//   return {
//     "Content-Type": "application/json",
//     ...(token ? { Authorization: `Bearer ${token}` } : {}),
//   };
// };

// const formatDateTime = (isoOrStr) => {
//   if (!isoOrStr) return "";
//   const d = new Date(isoOrStr);
//   if (Number.isNaN(d.getTime())) return isoOrStr;
//   return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], {
//     hour: "2-digit",
//     minute: "2-digit",
//   })}`;
// };

// const getCurrentAssistant = () => {
//   try {
//     const raw =
//       JSON.parse(localStorage.getItem("user") || "null") ||
//       JSON.parse(localStorage.getItem("currentUser") || "null") ||
//       {};

//     const id =
//       raw.stud_Assistance_id || raw.assistantId || raw.id || raw.userId;
//     const campus =
//       raw.campus ||
//       raw.campusName ||
//       raw.adminCampus ||
//       localStorage.getItem("campus") ||
//       "";
//     const name =
//       raw.name ||
//       raw.fullName ||
//       `${raw.first_name || ""} ${raw.last_name || ""}`.trim() ||
//       "You";

//     return {
//       id: id ? parseInt(id, 10) : null,
//       campus: normalizeCampus(campus),
//       name,
//     };
//   } catch {
//     return { id: null, campus: "", name: "You" };
//   }
// };

// /**
//  * Safely get a numeric timestamp for sorting (newest first)
//  */
// const getTimeValue = (note) => {
//   const raw =
//     note.createdAt ||
//     note.timestamp ||
//     note.created_at ||
//     note.time ||
//     null;

//   if (raw) {
//     const d = new Date(raw);
//     if (!Number.isNaN(d.getTime())) return d.getTime();
//   }

//   // fallback: if id is a numeric timestamp (e.g. Date.now())
//   if (typeof note.id === "number") return note.id;
//   if (typeof note.id === "string" && /^\d+$/.test(note.id))
//     return parseInt(note.id, 10);

//   return 0;
// };

// /**
//  * Build a notification from /shift-exchanges/my-exchanges item
//  */
// const myExchangeToNotif = (ex, myId) => {
//   const status = ex.shift_Exchange_status || "PENDING";
//   const shift = ex.shifts;
//   const dateStr = shift?.shift_date ? formatDateTime(shift.shift_date) : "";
//   const locationName =
//     ex.shifts?.schedule?.location?.name ||
//     ex.shifts?.schedule?.name ||
//     "iCenter";

//   const requesterName = ex.requester?.name || "Unknown";
//   const accepterName = ex.accepter?.name || "Unknown";

//   let message;

//   if (ex.requester_id === myId) {
//     // I am the one who requested
//     if (status === "PENDING") {
//       message = `You requested a shift exchange for ${dateStr} at ${locationName}. Waiting for response.`;
//     } else if (status === "ACCEPTED") {
//       message = `Your shift exchange for ${dateStr} at ${locationName} was ACCEPTED by ${accepterName}.`;
//     } else if (status === "REJECTED") {
//       message = `Your shift exchange for ${dateStr} at ${locationName} was REJECTED by ${accepterName}.`;
//     } else {
//       message = `Your shift exchange for ${dateStr} at ${locationName} is ${status}.`;
//     }
//   } else if (ex.accepter_id === myId) {
//     // I am the one who accepted/rejected
//     if (status === "ACCEPTED") {
//       message = `You ACCEPTED a shift exchange from ${requesterName} for ${dateStr} at ${locationName}.`;
//     } else if (status === "REJECTED") {
//       message = `You REJECTED a shift exchange from ${requesterName} for ${dateStr} at ${locationName}.`;
//     } else {
//       message = `You responded with status ${status} to a shift exchange from ${requesterName} for ${dateStr} at ${locationName}.`;
//     }
//   } else {
//     // just in case
//     message = `Shift exchange for ${dateStr} at ${locationName} – status ${status}.`;
//   }

//   if (ex.reason) {
//     const r = String(ex.reason || "").trim();
//     if (r) message += ` Reason: ${r}`;
//   }

//   return {
//     id: `my-${ex.exchange_id}-${status}`,
//     type: "shift-exchange",
//     message,
//     status,
//     createdAt: ex.created_Date || ex.createdAt || new Date().toISOString(),
//     read: false,
//   };
// };

// /**
//  * Build notifications from /shift-exchanges/pending item
//  * (requests that I can accept)
//  */
// const pendingToNotif = (ex) => {
//   const shift = ex.shifts;
//   const dateStr = shift?.shift_date ? formatDateTime(shift.shift_date) : "";
//   const locationName =
//     shift?.schedule?.location?.name || shift?.schedule?.name || "iCenter";
//   const requesterName = ex.requester?.name || "Unknown";

//   let message = `${requesterName} requested a shift exchange for ${dateStr} at ${locationName}. You can accept or decline this request.`;

//   if (ex.reason) {
//     const r = String(ex.reason || "").trim();
//     if (r) message += ` Reason: ${r}`;
//   }

//   return {
//     id: `pending-${ex.exchange_id}`,
//     type: "shift-exchange",
//     message,
//     status: "PENDING",
//     createdAt: ex.created_Date || ex.createdAt || new Date().toISOString(),
//     read: false,
//   };
// };

// function StudentNotifications() {
//   const [assistant, setAssistant] = useState(getCurrentAssistant());
//   const [campus, setCampus] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [statusMsg, setStatusMsg] = useState("");
//   const [localOnlyNotifs, setLocalOnlyNotifs] = useState([]); // EVERYTHING we render

//   // read campus from assistant info
//   useEffect(() => {
//     setCampus(assistant.campus);
//   }, [assistant]);

//   /* ---- localStorage <-> state sync for studentNotifications ---- */
//   const reloadLocalStudentNotifications = useCallback(() => {
//     const all =
//       JSON.parse(localStorage.getItem("studentNotifications") || "[]") || [];
//     const sorted = [...all].sort((a, b) => getTimeValue(b) - getTimeValue(a));
//     setLocalOnlyNotifs(sorted);
//   }, []);

//   const writeStudentNotifications = useCallback((items) => {
//     localStorage.setItem("studentNotifications", JSON.stringify(items));
//     try {
//       window.dispatchEvent(
//         new StorageEvent("storage", { key: "studentNotifications" })
//       );
//     } catch {
//       // ignore
//     }
//   }, []);

//   /* ---- Fetch my exchanges & pending from backend ---- */
//   const fetchExchangesFromBackend = useCallback(async () => {
//     if (!assistant.id) {
//       setStatusMsg("Unable to determine current assistant ID.");
//       return;
//     }

//     setLoading(true);
//     setStatusMsg("");

//     try {
//       // 1. my exchanges
//       const resMy = await fetch(
//         `${API_BASE_URL}/shift-exchanges/my-exchanges`,
//         {
//           method: "GET",
//           headers: getAuthHeaders(),
//           credentials: "include",
//         }
//       );

//       if (resMy.status === 403 || resMy.status === 401) {
//         console.warn(
//           "[StudentNotifications] my-exchanges unauthorized",
//           resMy.status
//         );
//       }

//       const jsonMy = resMy.ok ? await resMy.json() : { data: [] };
//       const listMy = Array.isArray(jsonMy.data) ? jsonMy.data : [];
//       const myNotifs = listMy.map((ex) => myExchangeToNotif(ex, assistant.id));

//       // 2. pending I can respond to
//       const resPending = await fetch(
//         `${API_BASE_URL}/shift-exchanges/pending`,
//         {
//           method: "GET",
//           headers: getAuthHeaders(),
//           credentials: "include",
//         }
//       );

//       if (resPending.status === 403 || resPending.status === 401) {
//         console.warn(
//           "[StudentNotifications] pending unauthorized",
//           resPending.status
//         );
//       }

//       const jsonPending = resPending.ok ? await resPending.json() : { data: [] };
//       const listPending = Array.isArray(jsonPending.data)
//         ? jsonPending.data
//         : [];
//       const pendingNotifs = listPending.map(pendingToNotif);

//       const combined = [...pendingNotifs, ...myNotifs];

//       // merge with existing studentNotifications in localStorage
//       const existing =
//         JSON.parse(localStorage.getItem("studentNotifications") || "[]") || [];

//       const existingIds = new Set(existing.map((n) => n.id));
//       const newOnes = combined.filter((n) => !existingIds.has(n.id));

//       const merged = [...newOnes, ...existing].sort(
//         (a, b) => getTimeValue(b) - getTimeValue(a)
//       );

//       writeStudentNotifications(merged);
//       reloadLocalStudentNotifications();
//     } catch (err) {
//       console.error("[StudentNotifications] fetch error:", err);
//       setStatusMsg("Failed to fetch shift exchanges from backend.");
//     } finally {
//       setLoading(false);
//     }
//   }, [assistant.id, reloadLocalStudentNotifications, writeStudentNotifications]);

//   // initial load + when assistant changes
//   useEffect(() => {
//     reloadLocalStudentNotifications();
//     fetchExchangesFromBackend();
//   }, [assistant.id, fetchExchangesFromBackend, reloadLocalStudentNotifications]);

//   /* ---- Mark as read / Clear ---- */
//   const markAsRead = (id) => {
//     const all =
//       JSON.parse(localStorage.getItem("studentNotifications") || "[]") || [];
//     const updated = all.map((n) => (n.id === id ? { ...n, read: true } : n));
//     updated.sort((a, b) => getTimeValue(b) - getTimeValue(a));
//     writeStudentNotifications(updated);
//     reloadLocalStudentNotifications();
//   };

//   const clearAll = () => {
//     writeStudentNotifications([]);
//     reloadLocalStudentNotifications();
//     setStatusMsg("Cleared your notifications.");
//   };

//   const unreadCount = (localOnlyNotifs || []).filter((n) => !n.read).length;

//   const handleBack = () => window.history.back();

//   // 👉 EVERYTHING we show (shift exchanges + disruptions) comes from localStorage
//   const allNotifications = localOnlyNotifs;

//   return (
//     <div className="notification-page">
//       {/* Header */}
//       <div className="page-header">
//         <button className="back-button" onClick={handleBack}>
//           <ArrowLeft size={20} />
//         </button>
//         <div>
//           <h1>Student Notifications</h1>
//           <p className="campus-label">
//             Campus: <strong>{campus || "Unknown"}</strong>
//           </p>
//         </div>
//         <div style={{ marginLeft: "auto", alignSelf: "center" }}>
//           <Bell size={18} style={{ marginRight: 6 }} />
//           <span>Unread: {unreadCount}</span>
//         </div>
//       </div>

//       {/* Notifications list */}
//       <div className="login-notifications">
//         <div className="section-header">
//           <h2>
//             <Bell size={20} /> Notifications
//           </h2>
//           {allNotifications.length > 0 && (
//             <button className="clear-btn" onClick={clearAll}>
//               Clear All
//             </button>
//           )}
//         </div>

//         {loading && (
//           <p className="empty-msg">Loading your notifications…</p>
//         )}

//         {!loading && allNotifications.length === 0 && !statusMsg && (
//           <p className="empty-msg">You have no notifications yet.</p>
//         )}

//         {!loading && allNotifications.length > 0 && (
//           <ul className="notification-list">
//             {allNotifications.map((note) => (
//               <li
//                 key={note.id}
//                 className={`notification-item ${
//                   note.read ? "read" : "unread"
//                 }`}
//               >
//                 <div className="notif-content">
//                   <User size={18} className="notif-icon" />
//                   <div>
//                     {/* Disruption notifications also have a title */}
//                     {note.title && (
//                       <p className="notif-title">{note.title}</p>
//                     )}
//                     <p className="notif-message">{note.message}</p>
//                     <span className="notif-time">
//                       {formatDateTime(note.createdAt || note.timestamp)}
//                     </span>
//                   </div>
//                 </div>

//                 {!note.read && (
//                   <button
//                     className="mark-read-btn"
//                     onClick={() => markAsRead(note.id)}
//                   >
//                     Mark as read
//                   </button>
//                 )}
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>

//       {statusMsg && (
//         <div
//           className={`status-message ${
//             statusMsg.startsWith("Failed") ? "error" : "success"
//           }`}
//         >
//           {statusMsg}
//         </div>
//       )}
//     </div>
//   );
// }

// export default StudentNotifications;




















// // src/pages/StudentNotifications.jsx
// import React, { useEffect, useState, useCallback } from "react";
// import { ArrowLeft, Bell, User } from "lucide-react";
// import "../styles/NotificationPage.scss";

// /* ---------- helpers ---------- */
// const normalizeCampus = (c) => (c || "").toString().trim().toUpperCase();

// const formatDateTime = (isoOrStr) => {
//   if (!isoOrStr) return "";
//   const d = new Date(isoOrStr);
//   if (Number.isNaN(d.getTime())) return isoOrStr;
//   return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], {
//     hour: "2-digit",
//     minute: "2-digit",
//   })}`;
// };

// const getCurrentAssistant = () => {
//   try {
//     const raw =
//       JSON.parse(localStorage.getItem("user") || "null") ||
//       JSON.parse(localStorage.getItem("currentUser") || "null") ||
//       {};

//     const id =
//       raw.stud_Assistance_id || raw.assistantId || raw.id || raw.userId;
//     const campus =
//       raw.campus ||
//       raw.campusName ||
//       raw.adminCampus ||
//       localStorage.getItem("campus") ||
//       "";
//     const name =
//       raw.name ||
//       raw.fullName ||
//       `${raw.first_name || ""} ${raw.last_name || ""}`.trim() ||
//       "You";

//     return {
//       id: id ? parseInt(id, 10) : null,
//       campus: normalizeCampus(campus),
//       name,
//     };
//   } catch {
//     return { id: null, campus: "", name: "You" };
//   }
// };

// /** Safely get a numeric timestamp for sorting (newest first) */
// const getTimeValue = (note) => {
//   const raw =
//     note.createdAt ||
//     note.timestamp ||
//     note.created_at ||
//     note.time ||
//     null;

//   if (raw) {
//     const d = new Date(raw);
//     if (!Number.isNaN(d.getTime())) return d.getTime();
//   }

//   if (typeof note.id === "number") return note.id;
//   if (typeof note.id === "string" && /^\d+$/.test(note.id))
//     return parseInt(note.id, 10);

//   return 0;
// };

// function StudentNotifications() {
//   const [assistant] = useState(getCurrentAssistant());
//   const [campus, setCampus] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [statusMsg, setStatusMsg] = useState("");
//   const [notifications, setNotifications] = useState([]); // EVERYTHING we render

//   // show campus label
//   useEffect(() => {
//     setCampus(assistant.campus);
//   }, [assistant]);

//   /** Safely read from localStorage */
//   const safeParseNotifications = () => {
//     try {
//       const raw = localStorage.getItem("studentNotifications");
//       if (!raw) return [];
//       const parsed = JSON.parse(raw);
//       if (!Array.isArray(parsed)) return [];
//       return parsed;
//     } catch (err) {
//       console.error(
//         "[StudentNotifications] Failed to parse studentNotifications:",
//         err,
//         "raw value:",
//         localStorage.getItem("studentNotifications")
//       );
//       return [];
//     }
//   };

//   /** Load + sort descending by time */
//   const reloadLocalStudentNotifications = useCallback(() => {
//     setLoading(true);
//     const all = safeParseNotifications();
//     const sorted = [...all].sort((a, b) => getTimeValue(b) - getTimeValue(a));
//     console.log(
//       "[StudentNotifications] reloadLocalStudentNotifications ->",
//       sorted
//     );
//     setNotifications(sorted);
//     setLoading(false);
//   }, []);

//   // initial load
//   useEffect(() => {
//     console.log(
//       "[StudentNotifications] initial localStorage studentNotifications:",
//       safeParseNotifications()
//     );
//     reloadLocalStudentNotifications();
//   }, [reloadLocalStudentNotifications]);

//   /* ---- Mark as read / Clear ---- */
//   const writeStudentNotifications = (items) => {
//     localStorage.setItem("studentNotifications", JSON.stringify(items));
//   };

//   const markAsRead = (id) => {
//     const all = safeParseNotifications();
//     const updated = all.map((n) => (n.id === id ? { ...n, read: true } : n));
//     updated.sort((a, b) => getTimeValue(b) - getTimeValue(a));
//     writeStudentNotifications(updated);
//     setNotifications(updated);
//   };

//   const clearAll = () => {
//     writeStudentNotifications([]);
//     setNotifications([]);
//     setStatusMsg("Cleared your notifications.");
//   };

//   const unreadCount = (notifications || []).filter((n) => !n.read).length;

//   const handleBack = () => window.history.back();

//   const allNotifications = notifications;

//   return (
//     <div className="notification-page">
//       {/* Header */}
//       <div className="page-header">
//         <button className="back-button" onClick={handleBack}>
//           <ArrowLeft size={20} />
//         </button>
//         <div>
//           <h1>Student Notifications</h1>
//           <p className="campus-label">
//             Campus: <strong>{campus || "Unknown"}</strong>
//           </p>
//         </div>
//         <div style={{ marginLeft: "auto", alignSelf: "center" }}>
//           <Bell size={18} style={{ marginRight: 6 }} />
//           <span>Unread: {unreadCount}</span>
//         </div>
//       </div>

//       {/* Notifications list */}
//       <div className="login-notifications">
//         <div className="section-header">
//           <h2>
//             <Bell size={20} /> Notifications
//           </h2>
//           {allNotifications.length > 0 && (
//             <button className="clear-btn" onClick={clearAll}>
//               Clear All
//             </button>
//           )}
//         </div>

//         {loading && <p className="empty-msg">Loading your notifications…</p>}

//         {!loading && allNotifications.length === 0 && !statusMsg && (
//           <p className="empty-msg">You have no notifications yet.</p>
//         )}

//         {!loading && allNotifications.length > 0 && (
//           <ul className="notification-list">
//             {allNotifications.map((note) => (
//               <li
//                 key={note.id}
//                 className={`notification-item ${
//                   note.read ? "read" : "unread"
//                 }`}
//               >
//                 <div className="notif-content">
//                   <User size={18} className="notif-icon" />
//                   <div>
//                     {note.title && (
//                       <p className="notif-title">{note.title}</p>
//                     )}
//                     <p className="notif-message">{note.message}</p>
//                     <span className="notif-time">
//                       {formatDateTime(note.createdAt || note.timestamp)}
//                     </span>
//                   </div>
//                 </div>

//                 {!note.read && (
//                   <button
//                     className="mark-read-btn"
//                     onClick={() => markAsRead(note.id)}
//                   >
//                     Mark as read
//                   </button>
//                 )}
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>

//       {statusMsg && (
//         <div
//           className={`status-message ${
//             statusMsg.startsWith("Failed") ? "error" : "success"
//           }`}
//         >
//           {statusMsg}
//         </div>
//       )}
//     </div>
//   );
// }

// export default StudentNotifications;

















//20 Nov

// src/pages/StudentNotifications.jsx
import React, { useEffect, useState, useCallback } from "react";
import { ArrowLeft, Bell, User } from "lucide-react";
import "../styles/NotificationPage.scss";

/* ---------- helpers ---------- */
const normalizeCampus = (c) => (c || "").toString().trim().toUpperCase();

const formatDateTime = (isoOrStr) => {
  if (!isoOrStr) return "";
  const d = new Date(isoOrStr);
  if (Number.isNaN(d.getTime())) return isoOrStr;
  return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
};

const getCurrentAssistant = () => {
  try {
    const raw =
      JSON.parse(localStorage.getItem("user") || "null") ||
      JSON.parse(localStorage.getItem("currentUser") || "null") ||
      {};

    const id =
      raw.stud_Assistance_id || raw.assistantId || raw.id || raw.userId;
    const campus =
      raw.campus ||
      raw.campusName ||
      raw.adminCampus ||
      localStorage.getItem("campus") ||
      "";
    const name =
      raw.name ||
      raw.fullName ||
      `${raw.first_name || ""} ${raw.last_name || ""}`.trim() ||
      "You";

    return {
      id: id ? parseInt(id, 10) : null,
      campus: normalizeCampus(campus),
      name,
    };
  } catch {
    return { id: null, campus: "", name: "You" };
  }
};

/** Safely get a numeric timestamp for sorting (newest first) */
const getTimeValue = (note) => {
  const raw =
    note.createdAt ||
    note.timestamp ||
    note.created_at ||
    note.time ||
    null;

  if (raw) {
    const d = new Date(raw);
    if (!Number.isNaN(d.getTime())) return d.getTime();
  }

  if (typeof note.id === "number") return note.id;
  if (typeof note.id === "string" && /^\d+$/.test(note.id))
    return parseInt(note.id, 10);

  return 0;
};

function StudentNotifications() {
  const [assistant] = useState(getCurrentAssistant());
  const [campus, setCampus] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [notifications, setNotifications] = useState([]); // EVERYTHING we render

  // show campus label
  useEffect(() => {
    setCampus(assistant.campus);
  }, [assistant]);

  /** Safely read from localStorage */
  const safeParseNotifications = () => {
    try {
      const raw = localStorage.getItem("studentNotifications");
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed;
    } catch (err) {
      console.error(
        "[StudentNotifications] Failed to parse studentNotifications:",
        err,
        "raw value:",
        localStorage.getItem("studentNotifications")
      );
      return [];
    }
  };

  /** Load + sort descending by time */
  const reloadLocalStudentNotifications = useCallback(() => {
    setLoading(true);
    const all = safeParseNotifications();
    console.log(
      "[StudentNotifications] reloadLocalStudentNotifications ->",
      all
    );
    console.log(
      "[StudentNotifications] disruption count:",
      all.filter((n) => n.type === "disruption").length
    );
    const sorted = [...all].sort((a, b) => getTimeValue(b) - getTimeValue(a));
    setNotifications(sorted);
    setLoading(false);
  }, []);

  // initial load
  useEffect(() => {
    console.log(
      "[StudentNotifications] initial localStorage studentNotifications:",
      safeParseNotifications()
    );
    reloadLocalStudentNotifications();
  }, [reloadLocalStudentNotifications]);

  /* ---- Mark as read / Clear ---- */
  const writeStudentNotifications = (items) => {
    localStorage.setItem("studentNotifications", JSON.stringify(items));
  };

  const markAsRead = (id) => {
    const all = safeParseNotifications();
    const updated = all.map((n) => (n.id === id ? { ...n, read: true } : n));
    updated.sort((a, b) => getTimeValue(b) - getTimeValue(a));
    writeStudentNotifications(updated);
    setNotifications(updated);
  };

  const clearAll = () => {
    writeStudentNotifications([]);
    setNotifications([]);
    setStatusMsg("Cleared your notifications.");
  };

  const unreadCount = (notifications || []).filter((n) => !n.read).length;

  const handleBack = () => window.history.back();

  const allNotifications = notifications;

  return (
    <div className="notification-page">
      {/* Header */}
      <div className="page-header">
        <button className="back-button" onClick={handleBack}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1>Student Notifications</h1>
          <p className="campus-label">
            Campus: <strong>{campus || "Unknown"}</strong>
          </p>
        </div>
        <div style={{ marginLeft: "auto", alignSelf: "center" }}>
          <Bell size={18} style={{ marginRight: 6 }} />
          <span>Unread: {unreadCount}</span>
        </div>
      </div>

      {/* Notifications list */}
      <div className="login-notifications">
        <div className="section-header">
          <h2>
            <Bell size={20} /> Notifications
          </h2>
          {allNotifications.length > 0 && (
            <button className="clear-btn" onClick={clearAll}>
              Clear All
            </button>
          )}
        </div>

        {loading && <p className="empty-msg">Loading your notifications…</p>}

        {!loading && allNotifications.length === 0 && !statusMsg && (
          <p className="empty-msg">You have no notifications yet.</p>
        )}

        {!loading && allNotifications.length > 0 && (
          <ul className="notification-list">
            {allNotifications.map((note) => (
              <li
                key={note.id}
                className={`notification-item ${
                  note.read ? "read" : "unread"
                }`}
              >
                <div className="notif-content">
                  <User size={18} className="notif-icon" />
                  <div>
                    {/* Type badge so we can SEE disruptions */}
                    <small className="notif-type-badge">
                      {note.type || "general"}
                    </small>

                    {note.title && (
                      <p className="notif-title">{note.title}</p>
                    )}

                    <p className="notif-message">{note.message}</p>
                    <span className="notif-time">
                      {formatDateTime(note.createdAt || note.timestamp)}
                    </span>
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

      {statusMsg && (
        <div
          className={`status-message ${
            statusMsg.startsWith("Failed") ? "error" : "success"
          }`}
        >
          {statusMsg}
        </div>
      )}
    </div>
  );
}

export default StudentNotifications;
