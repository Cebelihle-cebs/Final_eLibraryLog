// // src/pages/AdminDashboard.jsx
// import React, { useContext, useState, useEffect } from "react";
// import "../styles/AdminDashboard.scss";
// import { ReportContext } from "../context/ReportContext";
// import { Users, FileText, Bell, AlertTriangle } from "lucide-react";
// import { useNavigate } from "react-router-dom";

// const API_BASE_URL = "http://localhost:3100/api/v1";

// // ---- auth helpers ----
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

// const safeDateTime = (value) => {
//   if (!value) return 0;
//   const d = new Date(value);
//   const t = d.getTime();
//   return Number.isNaN(t) ? 0 : t;
// };

// // Pretty date/time for display
// const formatDateTime = (value) => {
//   if (!value) return "Not available";
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return String(value);
//   return d.toLocaleString(undefined, {
//     year: "numeric",
//     month: "short",
//     day: "2-digit",
//     hour: "2-digit",
//     minute: "2-digit",
//   });
// };

// function AdminDashboard() {
//   const { reports } = useContext(ReportContext);
//   const navigate = useNavigate();

//   const [unreadCount, setUnreadCount] = useState(0);

//   //  campus & admin id
//   const [campus, setCampus] = useState("");
//   const [adminId, setAdminId] = useState(null);

//   //  stats
//   const [totalAssistants, setTotalAssistants] = useState(0);
//   const [activeShiftExchanges, setActiveShiftExchanges] = useState(0);
//   const [pendingLeaveRequests, setPendingLeaveRequests] = useState(0);
//   const [reportedDisruptions, setReportedDisruptions] = useState(0);

//   //  recent activity from disruptions
//   const [recentDisruptions, setRecentDisruptions] = useState([]);

 
//   // 1. Load campus + adminId from localStorage
  
//   useEffect(() => {
//     try {
//       const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
//       const adminCampus =
//         storedUser.campus ||
//         storedUser.adminCampus ||
//         storedUser.campusName ||
//         localStorage.getItem("campus") ||
//         "";
//       const finalCampus = adminCampus ? adminCampus.toUpperCase() : "";
//       console.log("[AdminDashboard] campus:", finalCampus);
//       setCampus(finalCampus);

//       const id =
//         storedUser.admin_id ??
//         storedUser.id ??
//         storedUser.adminId ??
//         storedUser.user_id ??
//         null;
//       console.log("[AdminDashboard] adminId:", id);
//       setAdminId(id);
//     } catch {
//       setCampus("");
//       setAdminId(null);
//     }
//   }, []);

//   const isEmalahleniAdmin = campus === "EMALAHLENI";

//   // --------------------------------------------------
//   // 2. Notifications badge
//   // --------------------------------------------------
//   useEffect(() => {
//     const loadNotifications = () => {
//       const stored =
//         JSON.parse(localStorage.getItem("adminNotifications") || "[]") || [];
//       const unread = stored.filter((n) => !n.read).length;
//       setUnreadCount(unread);
//     };
//     loadNotifications();

//     const onStorage = (e) => {
//       if (e.key === "adminNotifications") loadNotifications();
//     };
//     window.addEventListener("storage", onStorage);
//     return () => window.removeEventListener("storage", onStorage);
//   }, []);

//   // --------------------------------------------------
//   // 3. Load stats from backend
//   // --------------------------------------------------
//   useEffect(() => {
//     const headers = getAuthHeaders();

//     const fetchClosureList = async (path) => {
//       try {
//         const res = await fetch(`${API_BASE_URL}${path}`, {
//           method: "GET",
//           headers,
//           credentials: "include",
//         });
//         if (!res.ok) {
//           console.warn(
//             `[AdminDashboard] disruptions ${path} status:`,
//             res.status
//           );
//           return [];
//         }
//         const json = await res.json();

//         if (Array.isArray(json)) return json;
//         if (Array.isArray(json.data)) return json.data;
//         if (Array.isArray(json.closures)) return json.closures;
//         if (json.data && Array.isArray(json.data.data)) return json.data.data;
//         return [];
//       } catch (err) {
//         console.error(
//           `[AdminDashboard] Error loading disruptions from ${path}:`,
//           err
//         );
//         return [];
//       }
//     };

//     const loadStats = async () => {
//       let assistantIds = [];

//       // 1️ Student Assistants
//       try {
//         const res = await fetch(
//           `${API_BASE_URL}/student-assistants/displayAllStudentAssistants`,
//           {
//             method: "GET",
//             headers,
//             credentials: "include",
//           }
//         );

//         if (res.ok) {
//           const json = await res.json();
//           const list = Array.isArray(json.data) ? json.data : [];
//           setTotalAssistants(json.count ?? list.length);

//           assistantIds = list
//             .map((sa) => sa.stud_Assistance_id ?? sa.studAssistanceId)
//             .filter((id) => id !== undefined && id !== null)
//             .map((id) => Number(id));
//         } else {
//           console.warn(
//             "[AdminDashboard] student assistants status:",
//             res.status
//           );
//         }
//       } catch (err) {
//         console.error("[AdminDashboard] Error loading student assistants:", err);
//       }

//       const assistantIdSet = new Set(assistantIds);
//       console.log("[AdminDashboard] assistant IDs for this admin:", [
//         ...assistantIdSet,
//       ]);

//       // Pending Leave Requests – ONLY for Emalahleni admin
//       if (isEmalahleniAdmin) {
//         try {
//           const res = await fetch(
//             `${API_BASE_URL}/leave-requests/pendingLeaveRequests`,
//             {
//               method: "GET",
//               headers,
//               credentials: "include",
//             }
//           );

//           if (res.ok) {
//             const json = await res.json();
//             const list = Array.isArray(json.data) ? json.data : [];
//             setPendingLeaveRequests(json.count ?? list.length);
//           } else {
//             console.warn(
//               "[AdminDashboard] pending leaves status:",
//               res.status
//             );
//           }
//         } catch (err) {
//           console.error("[AdminDashboard] Error loading pending leaves:", err);
//         }
//       } else {
//         setPendingLeaveRequests(0);
//       }

//       // 3️ Shift Exchanges – filter by student assistant IDs of this admin
//       try {
//         const res = await fetch(`${API_BASE_URL}/shift-exchanges/all`, {
//           method: "GET",
//           headers,
//           credentials: "include",
//         });

//         if (res.ok) {
//           const json = await res.json();
//           const list = Array.isArray(json.data) ? json.data : [];
//           console.log("[AdminDashboard] shift exchanges (raw):", list);

//           const campusExchanges = list.filter((ex) => {
//             const requesterId = Number(ex.requester_id ?? ex.requesterId);
//             const accepterId = Number(ex.accepter_id ?? ex.accepterId);
//             const specificId = Number(
//               ex.specific_assistant_id ?? ex.specificAssistantId
//             );

//             return (
//               (requesterId && assistantIdSet.has(requesterId)) ||
//               (accepterId && assistantIdSet.has(accepterId)) ||
//               (specificId && assistantIdSet.has(specificId))
//             );
//           });

//           console.log(
//             "[AdminDashboard] shift exchanges for this admin:",
//             campusExchanges
//           );

//           const active = campusExchanges.filter((ex) => {
//             const status =
//               ex.shift_Exchange_status ||
//               ex.shift_exchange_status ||
//               ex.exchange_status ||
//               ex.status ||
//               "";
//             return status !== "REJECTED";
//           });

//           setActiveShiftExchanges(active.length);
//         } else {
//           console.warn("[AdminDashboard] shift exchanges status:", res.status);
//         }
//       } catch (err) {
//         console.error("[AdminDashboard] Error loading shift exchanges:", err);
//       }

//       //  Disruptions – separate per admin/campus
//       const adminLoggedRaw = await fetchClosureList(
//         "/report-disruption/admin-logged"
//       );
//       const studentReportedRaw = await fetchClosureList(
//         "/report-disruption/student-reported"
//       );

//       const adminIdNum = adminId ? Number(adminId) : null;

//       const adminLogged = adminLoggedRaw.filter((c) => {
//         if (!adminIdNum) return true;
//         const reviewer = Number(
//           c.reviewed_by ?? c.reviewedBy ?? c.admin_id ?? c.adminId
//         );
//         return reviewer === adminIdNum;
//       });

//       const studentReported = studentReportedRaw.filter((c) => {
//         const sid = Number(
//           c.reported_by_student_id ??
//             c.student_id ??
//             c.studAssi_id ??
//             c.studentAssistantId ??
//             c.student_assistant_id
//         );
//         return sid && assistantIdSet.has(sid);
//       });

//       let allClosures = [...adminLogged, ...studentReported];

//       if (!allClosures.length) {
//         const generic = await fetchClosureList("/report-disruption");
//         allClosures = generic;
//       }

//       console.log(
//         "[AdminDashboard] disruptions combined (filtered):",
//         allClosures
//       );

//       const totalDisruptions = allClosures.length;
//       setReportedDisruptions(totalDisruptions);

//       // Sort newest → oldest using closure_date || date || createdAt
//       const sorted = [...allClosures].sort((a, b) => {
//         const aTime = safeDateTime(a.closure_date || a.date || a.createdAt);
//         const bTime = safeDateTime(b.closure_date || b.date || b.createdAt);
//         return bTime - aTime;
//       });

//       const mapped = sorted.slice(0, 5).map((d) => {
//         const rawTime = d.closure_date || d.date || d.createdAt || "";
//         return {
//           title: d.closure_type || d.type || "Disruption",
//           description: d.reason || d.description || "Reported disruption",
//           timestamp: rawTime,
//           displayTime: formatDateTime(rawTime),
//         };
//       });

//       setRecentDisruptions(mapped);
//     };

//     loadStats();
//   }, [isEmalahleniAdmin, adminId]);


//   //  Stats cards – hide Pending Leave card for Polokwane
  
//   const stats = [
//     {
//       title: "Total Student Assistants",
//       value: totalAssistants,
//       icon: <Users size={20} color="#3b82f6" />,
//     },
//     {
//       title: "Active Shift Exchanges",
//       value: activeShiftExchanges,
//       icon: <Bell size={20} color="#10b981" />,
//     },
//     ...(isEmalahleniAdmin
//       ? [
//           {
//             title: "Pending Leave Requests",
//             value: pendingLeaveRequests,
//             icon: <FileText size={20} color="#f59e0b" />,
//           },
//         ]
//       : []),
//     {
//       title: "Reported Disruptions",
//       value: reportedDisruptions,
//       icon: <AlertTriangle size={20} color="#ef4444" />,
//     },
//   ];

 
//   //  Recent Activity (backend disruptions → fallback to ReportContext)
//   //    sorted by date (newest first) with nice display time
 
//   const fallbackActivityRaw = reports
//     .map((r) => ({
//       title: r.type,
//       description: r.description,
//       timestamp: r.date,
//       displayTime: formatDateTime(r.date),
//     }))
//     .concat([
//       {
//         title: "New Assistant Added",
//         description: "Admin registered a new student assistant.",
//         timestamp: "2025-10-12",
//         displayTime: formatDateTime("2025-10-12"),
//       },
//       {
//         title: "Timetable Updated",
//         description: "Weekly schedule uploaded successfully.",
//         timestamp: "2025-10-10",
//         displayTime: formatDateTime("2025-10-10"),
//       },
//     ]);

//   const fallbackActivity = [...fallbackActivityRaw].sort(
//     (a, b) => safeDateTime(b.timestamp) - safeDateTime(a.timestamp)
//   );

//   const recentActivity = (recentDisruptions.length
//     ? recentDisruptions
//     : fallbackActivity
//   ).sort(
//     (a, b) => safeDateTime(b.timestamp) - safeDateTime(a.timestamp)
//   );

//   // 6. JSX
//   return (
//     <div className="admin-container">
//       <div
//         className="notification-icon"
//         onClick={() => navigate("/admin/notifications")}
//       >
//         <Bell size={24} />
//         {unreadCount > 0 && (
//           <span className="notification-badge">{unreadCount}</span>
//         )}
//       </div>

//       <div className="dashboard-header">
//         <h1 className="dashboard-title">Admin Dashboard</h1>
//         <p className="campus-label">
//           Campus: <strong>{campus || "Unknown"}</strong>
//         </p>
//       </div>

//       <div className="dashboard-content">
//         <p className="welcome-text">
//           Welcome back! Here's the latest overview.
//         </p>

//         {/*  Stats Section */}
//         <div className="stats-cards">
//           {stats.map((s, index) => (
//             <div className="stat-card" key={index}>
//               <div className="card-header">
//                 {s.title}
//                 {s.icon}
//               </div>
//               <div className="card-value">{s.value}</div>
//               <div className="card-subtext">Updated just now</div>
//             </div>
//           ))}
//         </div>

//         {/*  Quick Actions */}
//         <div className="quick-actions">
//           <h2>Quick Actions</h2>
//           <p>Manage operations quickly using the shortcuts below.</p>
//           <div className="action-buttons">
//             <button onClick={() => navigate("/admin/students")}>
//               Add Student Assistant
//             </button>

//             {isEmalahleniAdmin && (
//               <button onClick={() => navigate("/admin/view-leaves")}>
//                 View Leave Requests
//               </button>
//             )}

//             <button onClick={() => navigate("/admin/view-shift-exchanges")}>
//               View Shift Exchanges
//             </button>
//             <button onClick={() => navigate("/admin/disruption")}>
//               View Disruption Reports
//             </button>
//             <button onClick={() => navigate("/admin/generate-report")}>
//               Generate Report
//             </button>
//           </div>
//         </div>

//         {/*  Recent Activity */}
//         <div className="recent-activity">
//           <h2>Recent Activity</h2>
//           <p className="subtext">Latest reports and updates</p>

//           <ul className="activity-list">
//             {recentActivity.map((activity, index) => (
//               <li className="activity-item" key={index}>
//                 <div className="activity-info">
//                   <h4>{activity.title}</h4>
//                   <p>{activity.description}</p>
//                 </div>
//                 <div className="time">
//                   {activity.displayTime || formatDateTime(activity.timestamp)}
//                 </div>
//               </li>
//             ))}
//           </ul>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default AdminDashboard;




















// src/pages/AdminDashboard.jsx
import React, { useContext, useState, useEffect } from "react";
import "../styles/AdminDashboard.scss";
import { ReportContext } from "../context/ReportContext";
import { Users, FileText, Bell, AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = "http://localhost:3100/api/v1";

// ---- auth helpers ----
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

const safeDateTime = (value) => {
  if (!value) return 0;
  const d = new Date(value);
  const t = d.getTime();
  return Number.isNaN(t) ? 0 : t;
};

// Pretty date/time for display
const formatDateTime = (value) => {
  if (!value) return "Not available";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function AdminDashboard() {
  const { reports } = useContext(ReportContext);
  const navigate = useNavigate();

  const [unreadCount, setUnreadCount] = useState(0);

  // campus & admin id
  const [campus, setCampus] = useState("");
  const [adminId, setAdminId] = useState(null);

  // stats
  const [totalAssistants, setTotalAssistants] = useState(0);
  const [activeShiftExchanges, setActiveShiftExchanges] = useState(0);
  const [pendingLeaveRequests, setPendingLeaveRequests] = useState(0);
  const [reportedDisruptions, setReportedDisruptions] = useState(0);

  // recent activity from disruptions
  const [recentDisruptions, setRecentDisruptions] = useState([]);

  // 1. Load campus + adminId from localStorage
  useEffect(() => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      const adminCampus =
        storedUser.campus ||
        storedUser.adminCampus ||
        storedUser.campusName ||
        localStorage.getItem("campus") ||
        "";
      const finalCampus = adminCampus ? adminCampus.toUpperCase() : "";
      console.log("[AdminDashboard] campus:", finalCampus);
      setCampus(finalCampus);

      const id =
        storedUser.admin_id ??
        storedUser.id ??
        storedUser.adminId ??
        storedUser.user_id ??
        null;
      console.log("[AdminDashboard] adminId:", id);
      setAdminId(id);
    } catch {
      setCampus("");
      setAdminId(null);
    }
  }, []);

  const isEmalahleniAdmin = campus === "EMALAHLENI";

  // 2. Notifications badge
  useEffect(() => {
    const loadNotifications = () => {
      const stored =
        JSON.parse(localStorage.getItem("adminNotifications") || "[]") || [];
      const unread = stored.filter((n) => !n.read).length;
      setUnreadCount(unread);
    };
    loadNotifications();

    const onStorage = (e) => {
      if (e.key === "adminNotifications") loadNotifications();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // 3. Load stats from backend
  useEffect(() => {
    const headers = getAuthHeaders();

    const fetchClosureList = async (path) => {
      try {
        const res = await fetch(`${API_BASE_URL}${path}`, {
          method: "GET",
          headers,
          credentials: "include",
        });
        if (!res.ok) {
          console.warn(
            `[AdminDashboard] disruptions ${path} status:`,
            res.status
          );
          return [];
        }
        const json = await res.json();

        if (Array.isArray(json)) return json;
        if (Array.isArray(json.data)) return json.data;
        if (Array.isArray(json.closures)) return json.closures;
        if (json.data && Array.isArray(json.data.data)) return json.data.data;
        return [];
      } catch (err) {
        console.error(
          `[AdminDashboard] Error loading disruptions from ${path}:`,
          err
        );
        return [];
      }
    };

    const loadStats = async () => {
      let assistantIds = [];

      // 1️ Student Assistants
      try {
        const res = await fetch(
          `${API_BASE_URL}/student-assistants/displayAllStudentAssistants`,
          {
            method: "GET",
            headers,
            credentials: "include",
          }
        );

        if (res.ok) {
          const json = await res.json();
          const list = Array.isArray(json.data) ? json.data : [];
          setTotalAssistants(json.count ?? list.length);

          assistantIds = list
            .map((sa) => sa.stud_Assistance_id ?? sa.studAssistanceId)
            .filter((id) => id !== undefined && id !== null)
            .map((id) => Number(id));
        } else {
          console.warn(
            "[AdminDashboard] student assistants status:",
            res.status
          );
        }
      } catch (err) {
        console.error("[AdminDashboard] Error loading student assistants:", err);
      }

      const assistantIdSet = new Set(assistantIds);
      console.log("[AdminDashboard] assistant IDs for this admin:", [
        ...assistantIdSet,
      ]);

      // Pending Leave Requests – ONLY for Emalahleni admin
      if (isEmalahleniAdmin) {
        try {
          const res = await fetch(
            `${API_BASE_URL}/leave-requests/pendingLeaveRequests`,
            {
              method: "GET",
              headers,
              credentials: "include",
            }
          );

          if (res.ok) {
            const json = await res.json();
            const list = Array.isArray(json.data) ? json.data : [];
            setPendingLeaveRequests(json.count ?? list.length);
          } else {
            console.warn(
              "[AdminDashboard] pending leaves status:",
              res.status
            );
          }
        } catch (err) {
          console.error("[AdminDashboard] Error loading pending leaves:", err);
        }
      } else {
        setPendingLeaveRequests(0);
      }

      // 3️ Shift Exchanges – filter by student assistant IDs of this admin
      try {
        const res = await fetch(`${API_BASE_URL}/shift-exchanges/all`, {
          method: "GET",
          headers,
          credentials: "include",
        });

        if (res.ok) {
          const json = await res.json();
          const list = Array.isArray(json.data) ? json.data : [];
          console.log("[AdminDashboard] shift exchanges (raw):", list);

          const campusExchanges = list.filter((ex) => {
            const requesterId = Number(ex.requester_id ?? ex.requesterId);
            const accepterId = Number(ex.accepter_id ?? ex.accepterId);
            const specificId = Number(
              ex.specific_assistant_id ?? ex.specificAssistantId
            );

            return (
              (requesterId && assistantIdSet.has(requesterId)) ||
              (accepterId && assistantIdSet.has(accepterId)) ||
              (specificId && assistantIdSet.has(specificId))
            );
          });

          console.log(
            "[AdminDashboard] shift exchanges for this admin:",
            campusExchanges
          );

          const active = campusExchanges.filter((ex) => {
            const status =
              ex.shift_Exchange_status ||
              ex.shift_exchange_status ||
              ex.exchange_status ||
              ex.status ||
              "";
            return status !== "REJECTED";
          });

          setActiveShiftExchanges(active.length);
        } else {
          console.warn("[AdminDashboard] shift exchanges status:", res.status);
        }
      } catch (err) {
        console.error("[AdminDashboard] Error loading shift exchanges:", err);
      }

      // Disruptions – separate per admin/campus
      const adminLoggedRaw = await fetchClosureList(
        "/report-disruption/admin-logged"
      );
      const studentReportedRaw = await fetchClosureList(
        "/report-disruption/student-reported"
      );

      const adminIdNum = adminId ? Number(adminId) : null;

      const adminLogged = adminLoggedRaw.filter((c) => {
        if (!adminIdNum) return true;
        const reviewer = Number(
          c.reviewed_by ?? c.reviewedBy ?? c.admin_id ?? c.adminId
        );
        return reviewer === adminIdNum;
      });

      const studentReported = studentReportedRaw.filter((c) => {
        const sid = Number(
          c.reported_by_student_id ??
            c.student_id ??
            c.studAssi_id ??
            c.studentAssistantId ??
            c.student_assistant_id
        );
        return sid && assistantIdSet.has(sid);
      });

      let allClosures = [...adminLogged, ...studentReported];

      if (!allClosures.length) {
        const generic = await fetchClosureList("/report-disruption");
        allClosures = generic;
      }

      console.log(
        "[AdminDashboard] disruptions combined (filtered):",
        allClosures
      );

      const totalDisruptions = allClosures.length;
      setReportedDisruptions(totalDisruptions);

      // Sort newest → oldest using closure_date || date || createdAt
      const sorted = [...allClosures].sort((a, b) => {
        const aTime = safeDateTime(a.closure_date || a.date || a.createdAt);
        const bTime = safeDateTime(b.closure_date || b.date || b.createdAt);
        return bTime - aTime;
      });

      const mapped = sorted.slice(0, 5).map((d) => {
        const rawTime = d.closure_date || d.date || d.createdAt || "";
        return {
          title: d.closure_type || d.type || "Disruption",
          description: d.reason || d.description || "Reported disruption",
          timestamp: rawTime,
          displayTime: formatDateTime(rawTime),
        };
      });

      setRecentDisruptions(mapped);
    };

    loadStats();
  }, [isEmalahleniAdmin, adminId]);

  // Stats cards – hide Pending Leave card for Polokwane
  const stats = [
    {
      title: "Total Student Assistants",
      value: totalAssistants,
      icon: <Users size={20} color="#3b82f6" />,
    },
    {
      title: "Active Shift Exchanges",
      value: activeShiftExchanges,
      icon: <Bell size={20} color="#10b981" />,
    },
    ...(isEmalahleniAdmin
      ? [
          {
            title: "Pending Leave Requests",
            value: pendingLeaveRequests,
            icon: <FileText size={20} color="#f59e0b" />,
          },
        ]
      : []),
    {
      title: "Reported Disruptions",
      value: reportedDisruptions,
      icon: <AlertTriangle size={20} color="#ef4444" />,
    },
  ];

  // Recent Activity (backend disruptions → fallback to ReportContext)
  const fallbackActivityRaw = reports
    .map((r) => ({
      title: r.type,
      description: r.description,
      timestamp: r.date,
      displayTime: formatDateTime(r.date),
    }))
    .concat([
      {
        title: "New Assistant Added",
        description: "Admin registered a new student assistant.",
        timestamp: "2025-10-12",
        displayTime: formatDateTime("2025-10-12"),
      },
      {
        title: "Timetable Updated",
        description: "Weekly schedule uploaded successfully.",
        timestamp: "2025-10-10",
        displayTime: formatDateTime("2025-10-10"),
      },
    ]);

  const fallbackActivity = [...fallbackActivityRaw].sort(
    (a, b) => safeDateTime(b.timestamp) - safeDateTime(a.timestamp)
  );

  const recentActivity = (recentDisruptions.length
    ? recentDisruptions
    : fallbackActivity
  ).sort((a, b) => safeDateTime(b.timestamp) - safeDateTime(a.timestamp));

  // JSX
  return (
    <div className="admin-container">
      {/* Header with campus name + shaking bell */}
      <div className="dashboard-header">
        <h1 className="dashboard-title">Admin Dashboard</h1>

        <div className="header-right">
          <p className="campus-label">
            Campus: <strong>{campus || "Unknown"}</strong>
          </p>

          <div
            className={`notification-icon ${
              unreadCount > 0 ? "has-unread" : ""
            }`}
            onClick={() => navigate("/admin/notifications")}
          >
            {/* Filled blue bell to match your picture */}
            <svg
              className="notification-bell"
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="#0094FF"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M12 24c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6.3-6V11c0-3.1-2-5.6-4.9-6.3V4c0-.9-.8-1.7-1.7-1.7S9 3.1 9 4v.7C6.1 5.4 4 7.9 4 11v7L2 20v1h20v-1l-1.7-2z" />
            </svg>

            {unreadCount > 0 && (
              <span className="notification-badge">{unreadCount}</span>
            )}
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <p className="welcome-text">
          Welcome back! Here's the latest overview.
        </p>

        {/* Stats Section */}
        <div className="stats-cards">
          {stats.map((s, index) => (
            <div className="stat-card" key={index}>
              <div className="card-header">
                {s.title}
                {s.icon}
              </div>
              <div className="card-value">{s.value}</div>
              <div className="card-subtext">Updated just now</div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <p>Manage operations quickly using the shortcuts below.</p>
          <div className="action-buttons">
            <button onClick={() => navigate("/admin/students")}>
              Add Student Assistant
            </button>

            {isEmalahleniAdmin && (
              <button onClick={() => navigate("/admin/view-leaves")}>
                View Leave Requests
              </button>
            )}

            <button onClick={() => navigate("/admin/view-shift-exchanges")}>
              View Shift Exchanges
            </button>
            <button onClick={() => navigate("/admin/disruption")}>
              View Disruption Reports
            </button>
            <button onClick={() => navigate("/admin/generate-report")}>
              Generate Report
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="recent-activity">
          <h2>Recent Activity</h2>
          <p className="subtext">Latest reports and updates</p>

          <ul className="activity-list">
            {recentActivity.map((activity, index) => (
              <li className="activity-item" key={index}>
                <div className="activity-info">
                  <h4>{activity.title}</h4>
                  <p>{activity.description}</p>
                </div>
                <div className="time">
                  {activity.displayTime || formatDateTime(activity.timestamp)}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
