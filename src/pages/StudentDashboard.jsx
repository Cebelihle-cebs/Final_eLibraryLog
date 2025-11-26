// // src/pages/StudentDashboard.jsx
// import React, { useEffect, useState, useContext } from "react";
// import "../styles/StudentDashboard.scss";
// import { FileText, Clock, Bell, Upload } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import { ReportContext } from "../context/ReportContext";

// /* ==========================
//    API + HELPERS
//    ========================== */

// const API_BASE_URL = "http://localhost:3100/api/v1";
// const SHIFT_API_BASE = `${API_BASE_URL}/shifts`;

// const TOTAL_LEAVE_ALLOWANCE = 5; // days per year (still kept in case it's used elsewhere)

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

// const pad = (n) => (n < 10 ? `0${n}` : `${n}`);

// const formatTimeRange = (startUTC, endUTC) => {
//   if (!startUTC || !endUTC) return "";
//   const start = new Date(startUTC);
//   const end = new Date(endUTC);
//   if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "";

//   const fmt = (d) => {
//     const h = d.getHours();
//     const m = pad(d.getMinutes());
//     const suffix = h >= 12 ? "PM" : "AM";
//     const h12 = ((h + 11) % 12) + 1;
//     return `${h12}:${m} ${suffix}`;
//   };

//   return `${fmt(start)} – ${fmt(end)}`;
// };

// const toDateOnly = (value) => {
//   if (!value) return null;
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return null;
//   d.setHours(0, 0, 0, 0);
//   return d;
// };

// const diffHours = (startUTC, endUTC) => {
//   if (!startUTC || !endUTC) return 0;
//   const s = new Date(startUTC);
//   const e = new Date(endUTC);
//   if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
//   const ms = e.getTime() - s.getTime();
//   if (ms <= 0) return 0;
//   return ms / (1000 * 60 * 60);
// };

// const yearMonthSpan = (start, end) => {
//   if (!start || !end) return [];
//   const list = [];
//   const cur = new Date(start.getTime());
//   cur.setDate(1);

//   const last = new Date(end.getTime());
//   last.setDate(1);

//   while (cur <= last) {
//     list.push({ year: cur.getFullYear(), month: cur.getMonth() + 1 });
//     cur.setMonth(cur.getMonth() + 1);
//   }
//   return list;
// };

// const formatInitialSurnameFromName = (name = "") => {
//   if (!name || !name.trim()) return "Student";
//   const parts = name.trim().split(/\s+/);
//   if (parts.length === 1) return parts[0];
//   const first = parts[0];
//   const surname = parts[parts.length - 1];
//   const initial = first.charAt(0).toUpperCase();
//   const niceSurname =
//     surname.charAt(0).toUpperCase() + surname.slice(1).toLowerCase();
//   return `${initial}. ${niceSurname}`;
// };

// const assistantIdFromUser = (u = {}) =>
//   u.stud_Assistance_id ||
//   u.studentAssistantId ||
//   u.assistant_id ||
//   u.studentAssistant?.stud_Assistance_id ||
//   u.id;

// /* ==========================
//    COMPONENT
//    ========================== */

// function StudentDashboard() {
//   const navigate = useNavigate();
//   const { reports } = useContext(ReportContext);

//   const [notifications, setNotifications] = useState([]);
//   const [displayName, setDisplayName] = useState("Student");
//   const [assistantId, setAssistantId] = useState(null);
//   const [campus, setCampus] = useState("");
//   const [upcomingShift, setUpcomingShift] = useState(null);
//   const [hoursSummary, setHoursSummary] = useState({
//     thisWeek: "0 h",
//     thisMonth: "0 h",
//   });
//   const [loadingOverview, setLoadingOverview] = useState(false);

//   useEffect(() => {
//     try {
//       const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
//       const rawName =
//         storedUser.name ||
//         storedUser.fullName ||
//         storedUser.full_name ||
//         storedUser.studentAssistant?.name ||
//         null;
//       const finalName = formatInitialSurnameFromName(rawName);
//       setDisplayName(finalName);
//       const id = assistantIdFromUser(storedUser);
//       setAssistantId(id || null);
//       const rawCampus =
//         storedUser.campus ||
//         storedUser.campusName ||
//         localStorage.getItem("campus") ||
//         "";
//       setCampus(rawCampus || "");
//     } catch (e) {
//       setDisplayName("Student");
//       setAssistantId(null);
//       setCampus("");
//     }
//   }, []);

//   const isEMalahleni =
//     (campus || "").toString().trim().toLowerCase() === "emalahleni";

//   useEffect(() => {
//     const stored =
//       JSON.parse(localStorage.getItem("studentNotifications")) || [];
//     const shiftRequests =
//       JSON.parse(localStorage.getItem("shiftExchangeRequests")) || [];
//     const shiftNotifications = shiftRequests.map((req) => ({
//       id: req.id,
//       title: "Shift Exchange Request",
//       message: `Your peer requested to swap ${req.myShift} with ${req.requestedShift}. Reason: ${req.reason}`,
//       timestamp: new Date(req.id).toLocaleString(),
//       read: false,
//     }));
//     const merged = [...shiftNotifications, ...stored].sort(
//       (a, b) => b.id - a.id
//     );
//     setNotifications(merged);
//   }, []);

//   useEffect(() => {
//     if (!assistantId) return;

//     const loadOverview = async () => {
//       setLoadingOverview(true);
//       const headers = getAuthHeaders();
//       try {
//         const today = new Date();
//         today.setHours(0, 0, 0, 0);
//         const day = today.getDay();
//         const diffToMonday = (day === 0 ? -6 : 1) - day;
//         const weekStart = new Date(today);
//         weekStart.setDate(today.getDate() + diffToMonday);
//         const weekEnd = new Date(weekStart);
//         weekEnd.setDate(weekStart.getDate() + 6);
//         const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
//         const monthEnd = new Date(
//           today.getFullYear(),
//           today.getMonth() + 1,
//           0,
//           23,
//           59,
//           59,
//           999
//         );

//         const overallStart =
//           weekStart < monthStart ? weekStart : new Date(monthStart);
//         const overallEnd = weekEnd > monthEnd ? weekEnd : new Date(monthEnd);

//         const ymSpan = yearMonthSpan(overallStart, overallEnd);
//         const allShifts = [];
//         const seenShiftIds = new Set();

//         for (const { year, month } of ymSpan) {
//           const res = await fetch(
//             `${SHIFT_API_BASE}/student/${assistantId}?year=${year}&month=${month}`,
//             { method: "GET", headers, credentials: "include" }
//           );
//           if (!res.ok) continue;
//           const body = await res.json();
//           const shifts = body.shifts || body.data || [];
//           shifts.forEach((s) => {
//             const key = s.shift_id || s.id;
//             if (key && seenShiftIds.has(key)) return;
//             seenShiftIds.add(key);
//             allShifts.push(s);
//           });
//         }

//         let hoursWeek = 0;
//         let hoursMonth = 0;
//         const upcoming = allShifts
//           .filter((s) => {
//             const d = toDateOnly(s.shift_date);
//             return d && d >= today;
//           })
//           .sort(
//             (a, b) =>
//               new Date(a.shift_date).getTime() - new Date(b.shift_date).getTime()
//           )[0] || null;

//         allShifts.forEach((s) => {
//           const d = toDateOnly(s.shift_date);
//           if (!d) return;
//           const hrs = diffHours(s.start_time, s.end_time);
//           if (d >= weekStart && d <= weekEnd) hoursWeek += hrs;
//           if (d >= monthStart && d <= monthEnd) hoursMonth += hrs;
//         });

//         if (upcoming) {
//           const d = new Date(upcoming.shift_date);
//           const friendlyDate = d.toLocaleDateString(undefined, {
//             weekday: "long",
//             month: "short",
//             day: "numeric",
//           });
//           setUpcomingShift({
//             date: friendlyDate,
//             time: formatTimeRange(upcoming.start_time, upcoming.end_time),
//             location:
//               upcoming.schedule?.location?.name ||
//               upcoming.location_name ||
//               "Library",
//             status: "Confirmed",
//           });
//         } else setUpcomingShift(null);

//         setHoursSummary({
//           thisWeek: `${hoursWeek.toFixed(1)} h`,
//           thisMonth: `${hoursMonth.toFixed(1)} h`,
//         });
//       } finally {
//         setLoadingOverview(false);
//       }
//     };

//     loadOverview();
//   }, [assistantId, isEMalahleni]);

//   return (
//     <div className="dashboard-container">
//       <div className="main-content">
//         <div className="welcome-section-with-bell">
//           <h2>Welcome Back, {displayName}</h2>
//           <button
//             className="notification-bell-btn"
//             onClick={() => navigate("/student-notifications")}
//           >
//             <Bell size={24} />
//             {notifications.length > 0 && (
//               <span className="notif-badge">{notifications.length}</span>
//             )}
//           </button>
//         </div>

//         <p>
//           Here's a quick overview of your upcoming shifts and activities. Stay
//           organized!
//         </p>

//         <div className="section-card">
//           <div className="section-header">
//             <div className="section-icon">
//               <Clock size={20} />
//             </div>
//             <h3>Upcoming Shift</h3>
//           </div>

//           {loadingOverview && !upcomingShift ? (
//             <div className="shift-details">
//               <p>Loading your schedule…</p>
//             </div>
//           ) : upcomingShift ? (
//             <div className="shift-details">
//               <p className="shift-date">{upcomingShift.date}</p>
//               <p className="shift-time">{upcomingShift.time}</p>
//               <div className="shift-status">{upcomingShift.status}</div>
//               <p className="shift-location">{upcomingShift.location}</p>
//               <button
//                 className="view-schedule-btn"
//                 onClick={() => navigate("/schedule")}
//               >
//                 View Schedule
//               </button>
//             </div>
//           ) : (
//             <div className="shift-details">
//               <p>No upcoming shifts found in your schedule.</p>
//               <button
//                 className="view-schedule-btn"
//                 onClick={() => navigate("/schedule")}
//               >
//                 View Schedule
//               </button>
//             </div>
//           )}
//         </div>

//         <div className="quick-actions-row">
//           {isEMalahleni && (
//             <>
//               <button
//                 className="action-button primary"
//                 onClick={() => navigate("/leave")}
//               >
//                 <FileText size={20} />
//                 <span>Request Leave</span>
//               </button>

//               <button
//                 className="action-button secondary"
//                 onClick={() => navigate("/upload-proof-page")}
//               >
//                 <Upload size={20} />
//                 <span>Leave Request Submission</span>
//               </button>
//             </>
//           )}
//         </div>

//         <div className="section-card">
//           <div className="section-header">
//             <div className="section-icon">
//               <Clock size={20} />
//             </div>
//             <h3>Hours Summary</h3>
//           </div>
//           <div className="hours-summary">
//             <div className="hours-item">
//               <p className="hours-label">This Week</p>
//               <p className="hours-value">{hoursSummary.thisWeek}</p>
//             </div>
//             <div className="hours-item">
//               <p className="hours-label">This Month</p>
//               <p className="hours-value">{hoursSummary.thisMonth}</p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default StudentDashboard;













//WORKING


// // src/pages/StudentDashboard.jsx
// import React, { useEffect, useState, useContext } from "react";
// import "../styles/StudentDashboard.scss";
// import { FileText, Clock, Bell, Upload } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import { ReportContext } from "../context/ReportContext";

// /* ==========================
//    API + HELPERS
//    ========================== */

// const API_BASE_URL = "http://localhost:3100/api/v1";
// const SHIFT_API_BASE = `${API_BASE_URL}/shifts`;

// const TOTAL_LEAVE_ALLOWANCE = 5; // days per year (still kept in case it's used elsewhere)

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

// const pad = (n) => (n < 10 ? `0${n}` : `${n}`);

// const formatTimeRange = (startUTC, endUTC) => {
//   if (!startUTC || !endUTC) return "";
//   const start = new Date(startUTC);
//   const end = new Date(endUTC);
//   if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "";

//   const fmt = (d) => {
//     const h = d.getHours();
//     const m = pad(d.getMinutes());
//     const suffix = h >= 12 ? "PM" : "AM";
//     const h12 = ((h + 11) % 12) + 1;
//     return `${h12}:${m} ${suffix}`;
//   };

//   return `${fmt(start)} – ${fmt(end)}`;
// };

// const toDateOnly = (value) => {
//   if (!value) return null;
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return null;
//   d.setHours(0, 0, 0, 0);
//   return d;
// };

// const diffHours = (startUTC, endUTC) => {
//   if (!startUTC || !endUTC) return 0;
//   const s = new Date(startUTC);
//   const e = new Date(endUTC);
//   if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
//   const ms = e.getTime() - s.getTime();
//   if (ms <= 0) return 0;
//   return ms / (1000 * 60 * 60);
// };

// const yearMonthSpan = (start, end) => {
//   if (!start || !end) return [];
//   const list = [];
//   const cur = new Date(start.getTime());
//   cur.setDate(1);

//   const last = new Date(end.getTime());
//   last.setDate(1);

//   while (cur <= last) {
//     list.push({ year: cur.getFullYear(), month: cur.getMonth() + 1 });
//     cur.setMonth(cur.getMonth() + 1);
//   }
//   return list;
// };

// const formatInitialSurnameFromName = (name = "") => {
//   if (!name || !name.trim()) return "Student";
//   const parts = name.trim().split(/\s+/);
//   if (parts.length === 1) return parts[0];
//   const first = parts[0];
//   const surname = parts[parts.length - 1];
//   const initial = first.charAt(0).toUpperCase();
//   const niceSurname =
//     surname.charAt(0).toUpperCase() + surname.slice(1).toLowerCase();
//   return `${initial}. ${niceSurname}`;
// };

// const assistantIdFromUser = (u = {}) =>
//   u.stud_Assistance_id ||
//   u.studentAssistantId ||
//   u.assistant_id ||
//   u.studentAssistant?.stud_Assistance_id ||
//   u.id;

// /* ==========================
//    COMPONENT
//    ========================== */

// function StudentDashboard() {
//   const navigate = useNavigate();
//   const { reports } = useContext(ReportContext);

//   const [notifications, setNotifications] = useState([]);
//   const [displayName, setDisplayName] = useState("Student");
//   const [assistantId, setAssistantId] = useState(null);
//   const [campus, setCampus] = useState("");
//   const [upcomingShift, setUpcomingShift] = useState(null);
//   const [hoursSummary, setHoursSummary] = useState({
//     thisWeek: "0 h",
//     thisMonth: "0 h",
//   });
//   const [loadingOverview, setLoadingOverview] = useState(false);

//   useEffect(() => {
//     try {
//       const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
//       const rawName =
//         storedUser.name ||
//         storedUser.fullName ||
//         storedUser.full_name ||
//         storedUser.studentAssistant?.name ||
//         null;
//       const finalName = formatInitialSurnameFromName(rawName);
//       setDisplayName(finalName);
//       const id = assistantIdFromUser(storedUser);
//       setAssistantId(id || null);
//       const rawCampus =
//         storedUser.campus ||
//         storedUser.campusName ||
//         localStorage.getItem("campus") ||
//         "";
//       setCampus(rawCampus || "");
//     } catch (e) {
//       setDisplayName("Student");
//       setAssistantId(null);
//       setCampus("");
//     }
//   }, []);

//   const isEMalahleni =
//     (campus || "").toString().trim().toLowerCase() === "emalahleni";

//   /* ==========================
//      NOTIFICATIONS for bell
//      ========================== */

//   useEffect(() => {
//     // function to re-read notifications from localStorage
//     const recalcNotifications = () => {
//       const stored =
//         JSON.parse(localStorage.getItem("studentNotifications") || "[]") || [];
//       const shiftRequests =
//         JSON.parse(localStorage.getItem("shiftExchangeRequests") || "[]") || [];

//       const shiftNotifications = shiftRequests.map((req) => ({
//         id: req.id,
//         title: "Shift Exchange Request",
//         message: `Your peer requested to swap ${req.myShift} with ${req.requestedShift}. Reason: ${req.reason}`,
//         timestamp: new Date(req.id).toLocaleString(),
//         // these older ones we treat as unread until handled
//         read: false,
//       }));

//       const merged = [...shiftNotifications, ...stored];
//       setNotifications(merged);
//     };

//     // initial load
//     recalcNotifications();

//     // keep in sync when studentNotifications are updated
//     const handleStorage = (e) => {
//       if (!e.key || e.key === "studentNotifications") {
//         recalcNotifications();
//       }
//     };

//     window.addEventListener("storage", handleStorage);
//     // in case you ever dispatch a custom event
//     window.addEventListener("studentNotificationsUpdated", recalcNotifications);

//     return () => {
//       window.removeEventListener("storage", handleStorage);
//       window.removeEventListener(
//         "studentNotificationsUpdated",
//         recalcNotifications
//       );
//     };
//   }, []);

//   // unread = items with read === false, fallback to length if property missing
//   const unreadCount = notifications.length
//     ? notifications.filter((n) => n.read === false || n.read === undefined)
//         .length
//     : 0;

//   /* ==========================
//      OVERVIEW (shifts + hours)
//      ========================== */

//   useEffect(() => {
//     if (!assistantId) return;

//     const loadOverview = async () => {
//       setLoadingOverview(true);
//       const headers = getAuthHeaders();
//       try {
//         const today = new Date();
//         today.setHours(0, 0, 0, 0);
//         const day = today.getDay();
//         const diffToMonday = (day === 0 ? -6 : 1) - day;
//         const weekStart = new Date(today);
//         weekStart.setDate(today.getDate() + diffToMonday);
//         const weekEnd = new Date(weekStart);
//         weekEnd.setDate(weekStart.getDate() + 6);
//         const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
//         const monthEnd = new Date(
//           today.getFullYear(),
//           today.getMonth() + 1,
//           0,
//           23,
//           59,
//           59,
//           999
//         );

//         const overallStart =
//           weekStart < monthStart ? weekStart : new Date(monthStart);
//         const overallEnd = weekEnd > monthEnd ? weekEnd : new Date(monthEnd);

//         const ymSpan = yearMonthSpan(overallStart, overallEnd);
//         const allShifts = [];
//         const seenShiftIds = new Set();

//         for (const { year, month } of ymSpan) {
//           const res = await fetch(
//             `${SHIFT_API_BASE}/student/${assistantId}?year=${year}&month=${month}`,
//             { method: "GET", headers, credentials: "include" }
//           );
//           if (!res.ok) continue;
//           const body = await res.json();
//           const shifts = body.shifts || body.data || [];
//           shifts.forEach((s) => {
//             const key = s.shift_id || s.id;
//             if (key && seenShiftIds.has(key)) return;
//             seenShiftIds.add(key);
//             allShifts.push(s);
//           });
//         }

//         let hoursWeek = 0;
//         let hoursMonth = 0;
//         const upcoming =
//           allShifts
//             .filter((s) => {
//               const d = toDateOnly(s.shift_date);
//               return d && d >= today;
//             })
//             .sort(
//               (a, b) =>
//                 new Date(a.shift_date).getTime() -
//                 new Date(b.shift_date).getTime()
//             )[0] || null;

//         allShifts.forEach((s) => {
//           const d = toDateOnly(s.shift_date);
//           if (!d) return;
//           const hrs = diffHours(s.start_time, s.end_time);
//           if (d >= weekStart && d <= weekEnd) hoursWeek += hrs;
//           if (d >= monthStart && d <= monthEnd) hoursMonth += hrs;
//         });

//         if (upcoming) {
//           const d = new Date(upcoming.shift_date);
//           const friendlyDate = d.toLocaleDateString(undefined, {
//             weekday: "long",
//             month: "short",
//             day: "numeric",
//           });
//           setUpcomingShift({
//             date: friendlyDate,
//             time: formatTimeRange(upcoming.start_time, upcoming.end_time),
//             location:
//               upcoming.schedule?.location?.name ||
//               upcoming.location_name ||
//               "Library",
//             status: "Confirmed",
//           });
//         } else setUpcomingShift(null);

//         setHoursSummary({
//           thisWeek: `${hoursWeek.toFixed(1)} h`,
//           thisMonth: `${hoursMonth.toFixed(1)} h`,
//         });
//       } finally {
//         setLoadingOverview(false);
//       }
//     };

//     loadOverview();
//   }, [assistantId, isEMalahleni]);

//   return (
//     <div className="dashboard-container">
//       <div className="main-content">
//         <div className="welcome-section-with-bell">
//           <h2>Welcome Back, {displayName}</h2>
//           <button
//             className="notification-bell-btn"
//             onClick={() => navigate("/student-notifications")}
//           >
//             <Bell size={24} />
//             {unreadCount > 0 && (
//               <span className="notif-badge">{unreadCount}</span>
//             )}
//           </button>
//         </div>

//         <p>
//           Here's a quick overview of your upcoming shifts and activities. Stay
//           organized!
//         </p>

//         <div className="section-card">
//           <div className="section-header">
//             <div className="section-icon">
//               <Clock size={20} />
//             </div>
//             <h3>Upcoming Shift</h3>
//           </div>

//           {loadingOverview && !upcomingShift ? (
//             <div className="shift-details">
//               <p>Loading your schedule…</p>
//             </div>
//           ) : upcomingShift ? (
//             <div className="shift-details">
//               <p className="shift-date">{upcomingShift.date}</p>
//               <p className="shift-time">{upcomingShift.time}</p>
//               <div className="shift-status">{upcomingShift.status}</div>
//               <p className="shift-location">{upcomingShift.location}</p>
//               <button
//                 className="view-schedule-btn"
//                 onClick={() => navigate("/schedule")}
//               >
//                 View Schedule
//               </button>
//             </div>
//           ) : (
//             <div className="shift-details">
//               <p>No upcoming shifts found in your schedule.</p>
//               <button
//                 className="view-schedule-btn"
//                 onClick={() => navigate("/schedule")}
//               >
//                 View Schedule
//               </button>
//             </div>
//           )}
//         </div>

//         <div className="quick-actions-row">
//           {isEMalahleni && (
//             <>
//               <button
//                 className="action-button primary"
//                 onClick={() => navigate("/leave")}
//               >
//                 <FileText size={20} />
//                 <span>Request Leave</span>
//               </button>

//               <button
//                 className="action-button secondary"
//                 onClick={() => navigate("/upload-proof-page")}
//               >
//                 <Upload size={20} />
//                 <span>Leave Request Submission</span>
//               </button>
//             </>
//           )}
//         </div>

//         <div className="section-card">
//           <div className="section-header">
//             <div className="section-icon">
//               <Clock size={20} />
//             </div>
//             <h3>Hours Summary</h3>
//           </div>
//           <div className="hours-summary">
//             <div className="hours-item">
//               <p className="hours-label">This Week</p>
//               <p className="hours-value">{hoursSummary.thisWeek}</p>
//             </div>
//             <div className="hours-item">
//               <p className="hours-label">This Month</p>
//               <p className="hours-value">{hoursSummary.thisMonth}</p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default StudentDashboard;


















// src/pages/StudentDashboard.jsx
import React, { useEffect, useState, useContext } from "react";
import "../styles/StudentDashboard.scss";
import { FileText, Clock, Upload } from "lucide-react"; // removed Bell here
import { useNavigate } from "react-router-dom";
import { ReportContext } from "../context/ReportContext";

/* ==========================
   API + HELPERS
   ========================== */

const API_BASE_URL = "http://localhost:3100/api/v1";
const SHIFT_API_BASE = `${API_BASE_URL}/shifts`;

const TOTAL_LEAVE_ALLOWANCE = 5; // days per year (still kept in case it's used elsewhere)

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

const pad = (n) => (n < 10 ? `0${n}` : `${n}`);

const formatTimeRange = (startUTC, endUTC) => {
  if (!startUTC || !endUTC) return "";
  const start = new Date(startUTC);
  const end = new Date(endUTC);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "";

  const fmt = (d) => {
    const h = d.getHours();
    const m = pad(d.getMinutes());
    const suffix = h >= 12 ? "PM" : "AM";
    const h12 = ((h + 11) % 12) + 1;
    return `${h12}:${m} ${suffix}`;
  };

  return `${fmt(start)} – ${fmt(end)}`;
};

const toDateOnly = (value) => {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  d.setHours(0, 0, 0, 0);
  return d;
};

const diffHours = (startUTC, endUTC) => {
  if (!startUTC || !endUTC) return 0;
  const s = new Date(startUTC);
  const e = new Date(endUTC);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
  const ms = e.getTime() - s.getTime();
  if (ms <= 0) return 0;
  return ms / (1000 * 60 * 60);
};

const yearMonthSpan = (start, end) => {
  if (!start || !end) return [];
  const list = [];
  const cur = new Date(start.getTime());
  cur.setDate(1);

  const last = new Date(end.getTime());
  last.setDate(1);

  while (cur <= last) {
    list.push({ year: cur.getFullYear(), month: cur.getMonth() + 1 });
    cur.setMonth(cur.getMonth() + 1);
  }
  return list;
};

const formatInitialSurnameFromName = (name = "") => {
  if (!name || !name.trim()) return "Student";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  const first = parts[0];
  const surname = parts[parts.length - 1];
  const initial = first.charAt(0).toUpperCase();
  const niceSurname =
    surname.charAt(0).toUpperCase() + surname.slice(1).toLowerCase();
  return `${initial}. ${niceSurname}`;
};

const assistantIdFromUser = (u = {}) =>
  u.stud_Assistance_id ||
  u.studentAssistantId ||
  u.assistant_id ||
  u.studentAssistant?.stud_Assistance_id ||
  u.id;

/* ==========================
   COMPONENT
   ========================== */

function StudentDashboard() {
  const navigate = useNavigate();
  const { reports } = useContext(ReportContext);

  const [notifications, setNotifications] = useState([]);
  const [displayName, setDisplayName] = useState("Student");
  const [assistantId, setAssistantId] = useState(null);
  const [campus, setCampus] = useState("");
  const [upcomingShift, setUpcomingShift] = useState(null);
  const [hoursSummary, setHoursSummary] = useState({
    thisWeek: "0 h",
    thisMonth: "0 h",
  });
  const [loadingOverview, setLoadingOverview] = useState(false);

  useEffect(() => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      const rawName =
        storedUser.name ||
        storedUser.fullName ||
        storedUser.full_name ||
        storedUser.studentAssistant?.name ||
        null;
      const finalName = formatInitialSurnameFromName(rawName);
      setDisplayName(finalName);
      const id = assistantIdFromUser(storedUser);
      setAssistantId(id || null);
      const rawCampus =
        storedUser.campus ||
        storedUser.campusName ||
        localStorage.getItem("campus") ||
        "";
      setCampus(rawCampus || "");
    } catch (e) {
      setDisplayName("Student");
      setAssistantId(null);
      setCampus("");
    }
  }, []);

  const isEMalahleni =
    (campus || "").toString().trim().toLowerCase() === "emalahleni";

  /* ==========================
     NOTIFICATIONS for bell
     ========================== */

  useEffect(() => {
    const recalcNotifications = () => {
      const stored =
        JSON.parse(localStorage.getItem("studentNotifications") || "[]") || [];
      const shiftRequests =
        JSON.parse(localStorage.getItem("shiftExchangeRequests") || "[]") || [];

      const shiftNotifications = shiftRequests.map((req) => ({
        id: req.id,
        title: "Shift Exchange Request",
        message: `Your peer requested to swap ${req.myShift} with ${req.requestedShift}. Reason: ${req.reason}`,
        timestamp: new Date(req.id).toLocaleString(),
        read: false,
      }));

      const merged = [...shiftNotifications, ...stored];
      setNotifications(merged);
    };

    recalcNotifications();

    const handleStorage = (e) => {
      if (!e.key || e.key === "studentNotifications") {
        recalcNotifications();
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("studentNotificationsUpdated", recalcNotifications);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(
        "studentNotificationsUpdated",
        recalcNotifications
      );
    };
  }, []);

  const unreadCount = notifications.length
    ? notifications.filter((n) => n.read === false || n.read === undefined)
        .length
    : 0;

  /* ==========================
     OVERVIEW (shifts + hours)
     ========================== */

  useEffect(() => {
    if (!assistantId) return;

    const loadOverview = async () => {
      setLoadingOverview(true);
      const headers = getAuthHeaders();
      try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const day = today.getDay();
        const diffToMonday = (day === 0 ? -6 : 1) - day;
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() + diffToMonday);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        const monthEnd = new Date(
          today.getFullYear(),
          today.getMonth() + 1,
          0,
          23,
          59,
          59,
          999
        );

        const overallStart =
          weekStart < monthStart ? weekStart : new Date(monthStart);
        const overallEnd = weekEnd > monthEnd ? weekEnd : new Date(monthEnd);

        const ymSpan = yearMonthSpan(overallStart, overallEnd);
        const allShifts = [];
        const seenShiftIds = new Set();

        for (const { year, month } of ymSpan) {
          const res = await fetch(
            `${SHIFT_API_BASE}/student/${assistantId}?year=${year}&month=${month}`,
            { method: "GET", headers, credentials: "include" }
          );
          if (!res.ok) continue;
          const body = await res.json();
          const shifts = body.shifts || body.data || [];
          shifts.forEach((s) => {
            const key = s.shift_id || s.id;
            if (key && seenShiftIds.has(key)) return;
            seenShiftIds.add(key);
            allShifts.push(s);
          });
        }

        let hoursWeek = 0;
        let hoursMonth = 0;
        const upcoming =
          allShifts
            .filter((s) => {
              const d = toDateOnly(s.shift_date);
              return d && d >= today;
            })
            .sort(
              (a, b) =>
                new Date(a.shift_date).getTime() -
                new Date(b.shift_date).getTime()
            )[0] || null;

        allShifts.forEach((s) => {
          const d = toDateOnly(s.shift_date);
          if (!d) return;
          const hrs = diffHours(s.start_time, s.end_time);
          if (d >= weekStart && d <= weekEnd) hoursWeek += hrs;
          if (d >= monthStart && d <= monthEnd) hoursMonth += hrs;
        });

        if (upcoming) {
          const d = new Date(upcoming.shift_date);
          const friendlyDate = d.toLocaleDateString(undefined, {
            weekday: "long",
            month: "short",
            day: "numeric",
          });
          setUpcomingShift({
            date: friendlyDate,
            time: formatTimeRange(upcoming.start_time, upcoming.end_time),
            location:
              upcoming.schedule?.location?.name ||
              upcoming.location_name ||
              "Library",
            status: "Confirmed",
          });
        } else setUpcomingShift(null);

        setHoursSummary({
          thisWeek: `${hoursWeek.toFixed(1)} h`,
          thisMonth: `${hoursMonth.toFixed(1)} h`,
        });
      } finally {
        setLoadingOverview(false);
      }
    };

    loadOverview();
  }, [assistantId, isEMalahleni]);

  return (
    <div className="dashboard-container">
      <div className="main-content">
        {/* Welcome + bell */}
        <div className="welcome-section-with-bell">
          <h2>Welcome Back, {displayName}</h2>
          <button
            className={`notification-bell-btn ${
              unreadCount > 0 ? "has-unread" : ""
            }`}
            onClick={() => navigate("/student-notifications")}
          >
            {/* SAME BLUE FILLED BELL AS ADMIN SIDE */}
            <svg
              className="student-bell"
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="#0094FF"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M12 24c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6.3-6V11c0-3.1-2-5.6-4.9-6.3V4c0-.9-.8-1.7-1.7-1.7S9 3.1 9 4v.7C6.1 5.4 4 7.9 4 11v7L2 20v1h20v-1l-1.7-2z" />
            </svg>

            {unreadCount > 0 && (
              <span className="notif-badge">{unreadCount}</span>
            )}
          </button>
        </div>

        <p>
          Here's a quick overview of your upcoming shifts and activities. Stay
          organized!
        </p>

        <div className="section-card">
          <div className="section-header">
            <div className="section-icon">
              <Clock size={20} />
            </div>
            <h3>Upcoming Shift</h3>
          </div>

          {loadingOverview && !upcomingShift ? (
            <div className="shift-details">
              <p>Loading your schedule…</p>
            </div>
          ) : upcomingShift ? (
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
          ) : (
            <div className="shift-details">
              <p>No upcoming shifts found in your schedule.</p>
              <button
                className="view-schedule-btn"
                onClick={() => navigate("/schedule")}
              >
                View Schedule
              </button>
            </div>
          )}
        </div>

        <div className="quick-actions-row">
          {isEMalahleni && (
            <>
              <button
                className="action-button primary"
                onClick={() => navigate("/leave")}
              >
                <FileText size={20} />
                <span>Request Leave</span>
              </button>

              <button
                className="action-button secondary"
                onClick={() => navigate("/upload-proof-page")}
              >
                <Upload size={20} />
                <span>Leave Request Submission</span>
              </button>
            </>
          )}
        </div>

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
      </div>
    </div>
  );
}

export default StudentDashboard;
