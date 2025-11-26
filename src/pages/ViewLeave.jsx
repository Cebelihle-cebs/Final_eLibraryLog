// // src/pages/ViewLeave.jsx
// import React, { useEffect, useState } from "react";
// import "../styles/ViewLeave.scss";

// const API_BASES = [
//   "http://localhost:3100/api/v1/leave-requests",  
//   "http://localhost:3100/api/v1/leaveRequest",    
// ];

// //  auth helpers (same pattern as other pages) 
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

// function formatDate(d) {
//   if (!d) return "-";
//   const date = typeof d === "string" ? new Date(d) : d;
//   if (Number.isNaN(date.getTime())) return "-";
//   return date.toLocaleDateString();
// }

// function prettifyStatus(status) {
//   if (!status) return "-";
//   const up = String(status).toUpperCase();
//   if (up === "PENDING") return "Pending";
//   if (up === "APPROVED") return "Approved";
//   if (up === "DECLINED") return "Declined";
//   return status;
// }

// function ViewLeave() {
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [leaveRequests, setLeaveRequests] = useState([]);

//   //LOAD LEAVES FROM BACKEND (only Emalahleni, filtered server-side) 
//   useEffect(() => {
//     const fetchLeaveRequests = async () => {
//       setLoading(true);
//       setError("");

//       let success = false;

//       for (const base of API_BASES) {
//         try {
//           const res = await fetch(`${base}/displayLeaveRequests`, {
//             method: "GET",
//             headers: getAuthHeaders(),
//             credentials: "include",
//           });

//           if (res.ok) {
//             const data = await res.json();

//             const rawList = Array.isArray(data)
//               ? data
//               : Array.isArray(data.data)
//               ? data.data
//               : Array.isArray(data.leaveRequests)
//               ? data.leaveRequests
//               : [];

//             const mapped = rawList.map((lr) => {
//               const sa = lr.studentAssistant || lr.student_assistant || lr.assistant || {};
//               const user = sa.user || {};
//               return {
//                 id: lr.leave_id || lr.id,
//                 studentName: sa.name || lr.studentName || lr.student_name || "Unknown",
//                 email: user.email || lr.email || "Unknown",
//                 campus: sa.campus || lr.campus || "Unknown",
//                 type: lr.leave_type || lr.type || "-",
//                 reason: lr.reason || "-",
//                 status: lr.isGranted || lr.status || "PENDING",
//                 startDate: lr.start_Date || lr.startDate,
//                 endDate: lr.end_date || lr.endDate,
//               };
//             });

//             setLeaveRequests(mapped);
//             success = true;
//             break;
//           }

         
//           if (res.status === 404) {
//             continue;
//           }

         
//           const text = await res.text();
//           throw new Error(`HTTP ${res.status}: ${text || "Unknown error"}`);
//         } catch (err) {
//           console.error("Error loading leave requests from", base, err);
//           // keep looping bases; final error handled below
//         }
//       }

//       if (!success) {
//         setError("Failed to load leave requests (status 404)");
//       }

//       setLoading(false);
//     };

//     fetchLeaveRequests();
//   }, []);

  
//   const sendStudentNotification = (studentEmail, status, reason, startDate, endDate) => {
//     const existing =
//       JSON.parse(localStorage.getItem("studentNotifications")) || [];
//     const newNotification = {
//       id: Date.now(),
//       title: "Leave Request Update",
//       message: `Your leave request from ${formatDate(
//         startDate
//       )} to ${formatDate(endDate)} has been ${status.toUpperCase()}. Reason: ${
//         reason || "N/A"
//       }`,
//       timestamp: new Date().toLocaleString(),
//       read: false,
//       email: studentEmail,
//     };
//     localStorage.setItem(
//       "studentNotifications",
//       JSON.stringify([newNotification, ...existing])
//     );
//   };

//   // APPROVE / REJECT – hits /updateLeaveRequest
//   const updateLeaveStatus = async (leaveId, newStatus) => {
//     try {
//       setLoading(true);
//       setError("");

//       let success = false;

//       for (const base of API_BASES) {
//         try {
//           const res = await fetch(`${base}/updateLeaveRequest`, {
//             method: "PUT",
//             headers: getAuthHeaders(),
//             credentials: "include",
//             body: JSON.stringify({
//               leave_id: leaveId,
//               isGranted: newStatus, // "APPROVED" or "DECLINED"
//             }),
//           });

//           if (res.ok) {
//             const data = await res.json();
//             console.log("Leave updated:", data);

//             const updated = leaveRequests.map((lr) =>
//               lr.id === leaveId ? { ...lr, status: newStatus } : lr
//             );
//             setLeaveRequests(updated);
//             success = true;
//             break;
//           }

//           if (res.status === 404) {
//             continue; 
//           }

//           const text = await res.text();
//           throw new Error(`HTTP ${res.status}: ${text || "Unknown error"}`);
//         } catch (err) {
//           console.error("Error updating leave status via API", err);
//         }
//       }

//       if (!success) {
//         setError("Failed to update leave request (endpoint not found)");
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleApprove = (leave) => {
//     if (
//       !window.confirm(
//         `Approve leave request for ${leave.studentName} (${formatDate(
//           leave.startDate
//         )} → ${formatDate(leave.endDate)})?`
//       )
//     ) {
//       return;
//     }
//     updateLeaveStatus(leave.id, "APPROVED");
//     sendStudentNotification(
//       leave.email,
//       "approved",
//       leave.reason,
//       leave.startDate,
//       leave.endDate
//     );
//   };

//   const handleReject = (leave) => {
//     if (
//       !window.confirm(
//         `Reject leave request for ${leave.studentName} (${formatDate(
//           leave.startDate
//         )} → ${formatDate(leave.endDate)})?`
//       )
//     ) {
//       return;
//     }
//     updateLeaveStatus(leave.id, "DECLINED");
//     sendStudentNotification(
//       leave.email,
//       "rejected",
//       leave.reason,
//       leave.startDate,
//       leave.endDate
//     );
//   };

//   return (
//     <div className="leave-request-page admin-view">
//       <h1 className="page-title">Leave Requests</h1>
//       <p className="page-subtitle">
//         Student assistants requesting time off (Emalahleni campus only)
//       </p>

//       {error && <p className="status-message error">{error}</p>}
//       {loading && <p className="status-message info">Loading leave requests…</p>}

//       <div className="leave-table-container">
//         <table className="leave-table">
//           <thead>
//             <tr>
//               <th>Student</th>
//               <th>Email</th>
//               <th>Campus</th>
//               <th>Type</th>
//               <th>Start</th>
//               <th>End</th>
//               <th>Reason</th>
//               <th>Status</th>
//               <th style={{ width: "150px" }}>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {leaveRequests.length === 0 ? (
//               <tr>
//                 <td colSpan={9} style={{ textAlign: "center" }}>
//                   {loading ? "Loading…" : "No leave requests found."}
//                 </td>
//               </tr>
//             ) : (
//               leaveRequests.map((lr) => (
//                 <tr key={lr.id}>
//                   <td>{lr.studentName}</td>
//                   <td>{lr.email}</td>
//                   <td>{lr.campus}</td>
//                   <td>{lr.type}</td>
//                   <td>{formatDate(lr.startDate)}</td>
//                   <td>{formatDate(lr.endDate)}</td>
//                   <td>{lr.reason}</td>
//                   <td>
//                     <span
//                       className={`status-badge ${String(lr.status)
//                         .toLowerCase()
//                         .trim()}`}
//                     >
//                       {prettifyStatus(lr.status)}
//                     </span>
//                   </td>
//                   <td>
//                     <div className="actions-cell">
//                       <button
//                         className="approve-btn"
//                         disabled={loading || lr.status === "APPROVED"}
//                         onClick={() => handleApprove(lr)}
//                       >
//                         Approve
//                       </button>
//                       <button
//                         className="reject-btn"
//                         disabled={loading || lr.status === "DECLINED"}
//                         onClick={() => handleReject(lr)}
//                       >
//                         Reject
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }

// export default ViewLeave;



















// src/pages/ViewLeave.jsx
import React, { useEffect, useState, useCallback } from "react";
import "../styles/ViewLeave.scss";
import openSocket from "socket.io-client";

const socket = openSocket("http://localhost:3100", {
  transports: ["websocket"],
  withCredentials: true,
});

const API_BASES = [
  "http://localhost:3100/api/v1/leave-requests",
  "http://localhost:3100/api/v1/leaveRequest",
];

//  auth helpers (same pattern as other pages)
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

function formatDate(d) {
  if (!d) return "-";
  const date = typeof d === "string" ? new Date(d) : d;
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString();
}

function prettifyStatus(status) {
  if (!status) return "-";
  const up = String(status).toUpperCase();
  if (up === "PENDING") return "Pending";
  if (up === "APPROVED") return "Approved";
  if (up === "DECLINED") return "Declined";
  return status;
}

function ViewLeave() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [leaveRequests, setLeaveRequests] = useState([]);

  /* ===========================
     LOAD LEAVES FROM BACKEND
     =========================== */
  const loadLeaveRequests = useCallback(async () => {
    setLoading(true);
    setError("");

    let success = false;

    for (const base of API_BASES) {
      try {
        const res = await fetch(`${base}/displayLeaveRequests`, {
          method: "GET",
          headers: getAuthHeaders(),
          credentials: "include",
        });

        if (res.ok) {
          const data = await res.json();

          const rawList = Array.isArray(data)
            ? data
            : Array.isArray(data.data)
            ? data.data
            : Array.isArray(data.leaveRequests)
            ? data.leaveRequests
            : [];

          const mapped = rawList.map((lr) => {
            const sa =
              lr.studentAssistant || lr.student_assistant || lr.assistant || {};
            const user = sa.user || {};
            return {
              id: lr.leave_id || lr.id,
              studentName:
                sa.name || lr.studentName || lr.student_name || "Unknown",
              email: user.email || lr.email || "Unknown",
              campus: sa.campus || lr.campus || "Unknown",
              type: lr.leave_type || lr.type || "-",
              reason: lr.reason || "-",
              status: lr.isGranted || lr.status || "PENDING",
              startDate: lr.start_Date || lr.startDate,
              endDate: lr.end_date || lr.endDate,
            };
          });

          setLeaveRequests(mapped);
          success = true;
          break;
        }

        if (res.status === 404) {
          // try next base
          continue;
        }

        const text = await res.text();
        throw new Error(`HTTP ${res.status}: ${text || "Unknown error"}`);
      } catch (err) {
        console.error("Error loading leave requests from", base, err);
        // keep looping bases; final error handled below
      }
    }

    if (!success) {
      setError("Failed to load leave requests (status 404)");
    }

    setLoading(false);
  }, []);

  // initial load
  useEffect(() => {
    loadLeaveRequests();
  }, [loadLeaveRequests]);

  /* ===========================
     POLLING – auto refresh every 5s
     =========================== */
  useEffect(() => {
    const id = setInterval(() => {
      loadLeaveRequests();
    }, 5000);

    return () => clearInterval(id);
  }, [loadLeaveRequests]);

  /* ===========================
     SOCKET – if backend ever emits newNotification
     =========================== */
  useEffect(() => {
    const onConnect = () => {
      console.log("[ViewLeave] socket connected:", socket.id);
    };

    const onNewNotification = (notification) => {
      console.log("[ViewLeave] newNotification received:", notification);
      // Any notification → reload leave list
      loadLeaveRequests();
    };

    const onError = (err) => {
      console.log("[ViewLeave] socket error:", err);
    };

    socket.on("connect", onConnect);
    socket.on("newNotification", onNewNotification);
    socket.on("connect_error", onError);

    return () => {
      socket.off("connect", onConnect);
      socket.off("newNotification", onNewNotification);
      socket.off("connect_error", onError);
    };
  }, [loadLeaveRequests]);

  /* ===========================
     STUDENT NOTIFICATION (localStorage)
     =========================== */
  const sendStudentNotification = (
    studentEmail,
    status,
    reason,
    startDate,
    endDate
  ) => {
    const existing =
      JSON.parse(localStorage.getItem("studentNotifications")) || [];
    const newNotification = {
      id: Date.now(),
      title: "Leave Request Update",
      message: `Your leave request from ${formatDate(
        startDate
      )} to ${formatDate(endDate)} has been ${status.toUpperCase()}. Reason: ${
        reason || "N/A"
      }`,
      timestamp: new Date().toLocaleString(),
      read: false,
      email: studentEmail,
    };
    localStorage.setItem(
      "studentNotifications",
      JSON.stringify([newNotification, ...existing])
    );
  };

  /* ===========================
     APPROVE / REJECT
     =========================== */
  const updateLeaveStatus = async (leaveId, newStatus) => {
    try {
      setLoading(true);
      setError("");

      let success = false;

      for (const base of API_BASES) {
        try {
          const res = await fetch(`${base}/updateLeaveRequest`, {
            method: "PUT",
            headers: getAuthHeaders(),
            credentials: "include",
            body: JSON.stringify({
              leave_id: leaveId,
              isGranted: newStatus, // "APPROVED" or "DECLINED"
            }),
          });

          if (res.ok) {
            const data = await res.json();
            console.log("Leave updated:", data);

            const updated = leaveRequests.map((lr) =>
              lr.id === leaveId ? { ...lr, status: newStatus } : lr
            );
            setLeaveRequests(updated);
            success = true;
            break;
          }

          if (res.status === 404) {
            continue;
          }

          const text = await res.text();
          throw new Error(`HTTP ${res.status}: ${text || "Unknown error"}`);
        } catch (err) {
          console.error("Error updating leave status via API", err);
        }
      }

      if (!success) {
        setError("Failed to update leave request (endpoint not found)");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = (leave) => {
    if (
      !window.confirm(
        `Approve leave request for ${leave.studentName} (${formatDate(
          leave.startDate
        )} → ${formatDate(leave.endDate)})?`
      )
    ) {
      return;
    }
    updateLeaveStatus(leave.id, "APPROVED");
    sendStudentNotification(
      leave.email,
      "approved",
      leave.reason,
      leave.startDate,
      leave.endDate
    );
  };

  const handleReject = (leave) => {
    if (
      !window.confirm(
        `Reject leave request for ${leave.studentName} (${formatDate(
          leave.startDate
        )} → ${formatDate(leave.endDate)})?`
      )
    ) {
      return;
    }
    updateLeaveStatus(leave.id, "DECLINED");
    sendStudentNotification(
      leave.email,
      "rejected",
      leave.reason,
      leave.startDate,
      leave.endDate
    );
  };

  return (
    <div className="leave-request-page admin-view">
      <h1 className="page-title">Leave Requests</h1>
      <p className="page-subtitle">
        Student assistants requesting time off (Emalahleni campus only)
      </p>

      {error && <p className="status-message error">{error}</p>}
      {loading && (
        <p className="status-message info">Loading leave requests…</p>
      )}

      <div className="leave-table-container">
        <table className="leave-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Email</th>
              <th>Campus</th>
              <th>Type</th>
              <th>Start</th>
              <th>End</th>
              <th>Reason</th>
              <th>Status</th>
              <th style={{ width: "150px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leaveRequests.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: "center" }}>
                  {loading ? "Loading…" : "No leave requests found."}
                </td>
              </tr>
            ) : (
              leaveRequests.map((lr) => (
                <tr key={lr.id}>
                  <td>{lr.studentName}</td>
                  <td>{lr.email}</td>
                  <td>{lr.campus}</td>
                  <td>{lr.type}</td>
                  <td>{formatDate(lr.startDate)}</td>
                  <td>{formatDate(lr.endDate)}</td>
                  <td>{lr.reason}</td>
                  <td>
                    <span
                      className={`status-badge ${String(lr.status)
                        .toLowerCase()
                        .trim()}`}
                    >
                      {prettifyStatus(lr.status)}
                    </span>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button
                        className="approve-btn"
                        disabled={loading || lr.status === "APPROVED"}
                        onClick={() => handleApprove(lr)}
                      >
                        Approve
                      </button>
                      <button
                        className="reject-btn"
                        disabled={loading || lr.status === "DECLINED"}
                        onClick={() => handleReject(lr)}
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ViewLeave;


























































