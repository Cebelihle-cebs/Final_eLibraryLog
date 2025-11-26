// // src/pages/ViewShiftExchange.jsx
// import React, { useState, useEffect } from "react";
// import { FileText, User, Calendar, X, MapPin, Clock } from "lucide-react";
// import "../styles/ViewShiftExchange.scss";
// import { useNavigate } from "react-router-dom";

// /* ===========================
//    API + HELPERS
//    =========================== */
// const API_BASE_URL = "http://localhost:3100/api/v1";
// const EXCHANGE_API_BASE = `${API_BASE_URL}/shift-exchanges`;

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

// /* Convert start/end UTC timestamps to "HH:MM AM – HH:MM PM" */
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

// // Map loc_id to readable names (adjust to match your DB)
// const LOCATION_LABELS = {
//   1: "iCenter",
//   2: "Library",
//   3: "Computer Lab",
//   4: "Lecture Hall",
// };

// const deriveLocationFromShift = (shift) => {
//   if (!shift) return "Unknown";
//   const locId =
//     shift.schedule?.loc_id ??
//     shift.schedule?.location_id ??
//     shift.loc_id ??
//     shift.location_id ??
//     null;

//   if (locId && LOCATION_LABELS[locId]) return LOCATION_LABELS[locId];
//   if (locId) return `Location #${locId}`;
//   return "Unknown";
// };

// /**
//  * Use any campus on the exchange itself or, if missing,
//  * look it up from the requester’s student-assistant record.
//  */
// const getExchangeCampus = (ex, assistantCampusMap) => {
//   let rawCampus =
//     ex.campus ||
//     ex.campusName ||
//     ex.Campus ||
//     ex.requester?.campus ||
//     ex.requester?.campusName ||
//     ex.requester?.Campus ||
//     ex.requester?.campus_name ||
//     ex.requester?.location?.campus ||
//     ex.shifts?.schedule?.campus ||
//     ex.shifts?.schedule?.Campus ||
//     ex.shifts?.schedule?.campus_name ||
//     "";

//   // If still empty, try via requester id → campus map
//   if (!rawCampus) {
//     const requesterId =
//       ex.requester_id ||
//       ex.requester?.stud_Assistance_id ||
//       ex.requester?.assistant_id ||
//       ex.requester?.studentAssistant_id ||
//       ex.requester?.id ||
//       ex.studentAssistant_id;

//     if (requesterId && assistantCampusMap[requesterId]) {
//       rawCampus = assistantCampusMap[requesterId];
//     }
//   }

//   const campus = rawCampus.toString().trim().toUpperCase();

//   console.log(
//     "[ViewShiftExchange] exchange_id:",
//     ex.exchange_id,
//     "campus from record/map:",
//     campus || "not available"
//   );

//   return campus;
// };

// function ViewShiftExchange() {
//   const navigate = useNavigate();

//   const [campus, setCampus] = useState(""); // admin campus
//   const [assistantCampusMap, setAssistantCampusMap] = useState({});
//   const [shiftExchanges, setShiftExchanges] = useState([]);
//   const [selectedRequest, setSelectedRequest] = useState(null);
//   const [isModalOpen, setIsModalOpen] = useState(false);

//   /* ===========================
//      LOAD ADMIN CAMPUS
//      =========================== */
//   useEffect(() => {
//     try {
//       const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
//       const adminCampus =
//         storedUser.campus ||
//         storedUser.adminCampus ||
//         storedUser.campusName ||
//         localStorage.getItem("campus") ||
//         "";

//       const campusUpper = adminCampus.toString().trim().toUpperCase();
//       setCampus(campusUpper);
//       console.log("[ViewShiftExchange] Admin campus:", campusUpper);
//     } catch (err) {
//       console.error("[ViewShiftExchange] Failed to read user from localStorage", err);
//       setCampus("");
//     }
//   }, []);

//   /* ===========================
//      FETCH ASSISTANTS + EXCHANGES
//      =========================== */
//   useEffect(() => {
//     // Wait until we know admin campus
//     if (!campus) return;

//     const headers = getAuthHeaders();

//     const loadData = async () => {
//       try {
//         //  Load all student assistants to build campus map
//         let campusMap = {};
//         try {
//           const saRes = await fetch(
//             `${API_BASE_URL}/student-assistants/displayAllStudentAssistants`,
//             {
//               method: "GET",
//               headers,
//               credentials: "include",
//             }
//           );

//           if (saRes.ok) {
//             const saBody = await saRes.json();
//             const assistants = Array.isArray(saBody)
//               ? saBody
//               : saBody.data || [];

//             assistants.forEach((sa) => {
//               const id =
//                 sa.stud_Assistance_id ||
//                 sa.studentAssistant_id ||
//                 sa.assistant_id ||
//                 sa.id;

//               if (!id) return;

//               const rawCampus =
//                 sa.campus ||
//                 sa.Campus ||
//                 sa.campus_name ||
//                 sa.campusName ||
//                 "";

//               const cUpper = rawCampus.toString().trim().toUpperCase();
//               if (cUpper) {
//                 campusMap[id] = cUpper;
//               }
//             });
//           } else {
//             console.warn(
//               "[ViewShiftExchange] Failed to load student assistants, status:",
//               saRes.status
//             );
//           }
//         } catch (err) {
//           console.error("[ViewShiftExchange] Error loading assistants:", err);
//         }

//         setAssistantCampusMap(campusMap);

//         //  Load all shift exchanges
//         const res = await fetch(`${EXCHANGE_API_BASE}/all`, {
//           method: "GET",
//           headers,
//           credentials: "include",
//         });

//         if (!res.ok) {
//           console.error("Failed to load shift exchanges");
//           setShiftExchanges([]);
//           return;
//         }

//         const body = await res.json();
//         const raw = body.data || [];

//         //  Filter by campus BEFORE mapping
//         const filteredRaw = raw.filter((ex) => {
//           const exCampus = getExchangeCampus(ex, campusMap);

//           // If exchange has no campus even after lookup, hide it from
//           // campus-specific views to avoid leaking data between campuses.
//           if (!exCampus) return false;

//           // Allow "POLOKWANE CAMPUS" vs "POLOKWANE", etc.
//           return exCampus.includes(campus) || campus.includes(exCampus);
//         });

//         const mapped = filteredRaw
//           .map((ex) => {
//             const requesterName = ex.requester?.name || "Unknown";
//             const requesterEmail = ex.requester?.user?.email || "";

//             const accepterName =
//               ex.accepter?.name ||
//               (ex.specific_assistant_id
//                 ? "Specific assistant"
//                 : "Pending / Broadcast");
//             const accepterEmail = ex.accepter?.user?.email || "";

//             const mainShift = ex.shifts || null; // requester's original shift
//             const returnShift = ex.return_shift || null; // accepter's shift

//             const mainDate = mainShift?.shift_date
//               ? new Date(mainShift.shift_date).toISOString().slice(0, 10)
//               : "";
//             const mainTime = formatTimeRange(
//               mainShift?.start_time,
//               mainShift?.end_time
//             );
//             const mainLoc = deriveLocationFromShift(mainShift);

//             const retDate = returnShift?.shift_date
//               ? new Date(returnShift.shift_date).toISOString().slice(0, 10)
//               : "";
//             const retTime = formatTimeRange(
//               returnShift?.start_time,
//               returnShift?.end_time
//             );
//             const retLoc = deriveLocationFromShift(returnShift);

//             return {
//               id: ex.exchange_id,
//               requesterName,
//               requesterEmail,
//               recipientName: accepterName,
//               recipientEmail: accepterEmail,
//               campus: getExchangeCampus(ex, campusMap),
//               yourShift: mainShift
//                 ? { date: mainDate, time: mainTime, location: mainLoc }
//                 : null,
//               theirShift: returnShift
//                 ? { date: retDate, time: retTime, location: retLoc }
//                 : null,
//               status: ex.shift_Exchange_status || "PENDING",
//               reason: ex.reason || "",
//               timestamp:
//                 ex.created_Date || ex.updatedAt || new Date().toISOString(),
//             };
//           })
//           .sort(
//             (a, b) =>
//               new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
//           );

//         setShiftExchanges(mapped);
//       } catch (err) {
//         console.error("[ViewShiftExchange] Error fetching shift exchanges:", err);
//         setShiftExchanges([]);
//       }
//     };

//     loadData();
//   }, [campus]);

//   const handleViewDetails = (request) => {
//     setSelectedRequest(request);
//     setIsModalOpen(true);
//   };

//   const handleCloseModal = () => {
//     setIsModalOpen(false);
//     setSelectedRequest(null);
//   };

//   return (
//     <div className="shift-exchange-page">
//       <div className="page-header">
//         <button
//           className="back-btn"
//           onClick={() => navigate(-1)}
//           aria-label="Back"
//         >
//           ← Back
//         </button>
//         <div>
//           <h1 className="page-title">All Shift Exchanges</h1>
//           <p className="page-subtitle">
//             Manage shift swap requests between student assistants
//           </p>
//           <p className="page-subtitle">
//             Showing exchanges for campus:{" "}
//             <strong>{campus || "Unknown"}</strong>
//           </p>
//         </div>
//       </div>

//       <div className="exchange-table-container">
//         <table className="exchange-table">
//           <thead>
//             <tr>
//               <th>Requester</th>
//               <th>Recipient</th>
//               <th>Requester Shift</th>
//               <th>Return Shift</th>
//               <th>Status</th>
//               <th>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {shiftExchanges.length === 0 ? (
//               <tr>
//                 <td colSpan="6" style={{ textAlign: "center", color: "#888" }}>
//                   No shift exchanges found.
//                 </td>
//               </tr>
//             ) : (
//               shiftExchanges.map((exchange) => (
//                 <tr key={exchange.id}>
//                   {/* Requester */}
//                   <td>
//                     <div className="student-info">
//                       <User size={16} color="#6b7280" />
//                       <span>
//                         {exchange.requesterName}
//                         {exchange.requesterEmail
//                           ? ` (${exchange.requesterEmail})`
//                           : ""}
//                       </span>
//                     </div>
//                   </td>

//                   {/* Recipient */}
//                   <td>
//                     <div className="student-info">
//                       <User size={16} color="#6b7280" />
//                       <span>
//                         {exchange.recipientName}
//                         {exchange.recipientEmail
//                           ? ` (${exchange.recipientEmail})`
//                           : ""}
//                       </span>
//                     </div>
//                   </td>

//                   {/* Requester Shift */}
//                   <td>
//                     {exchange.yourShift
//                       ? `${exchange.yourShift.date} ${exchange.yourShift.time}`
//                       : "—"}
//                   </td>

//                   {/* Return Shift */}
//                   <td>
//                     {exchange.theirShift
//                       ? `${exchange.theirShift.date} ${exchange.theirShift.time}`
//                       : "—"}
//                   </td>

//                   {/* Status */}
//                   <td>
//                     <span
//                       className={`status-badge ${exchange.status.toLowerCase()}`}
//                     >
//                       {exchange.status}
//                     </span>
//                   </td>

//                   {/* Actions */}
//                   <td>
//                     <button
//                       className="view-details-btn"
//                       onClick={() => handleViewDetails(exchange)}
//                     >
//                       <FileText size={14} /> View Details
//                     </button>
//                   </td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* Modal for Shift Exchange Details */}
//       {isModalOpen && selectedRequest && (
//         <div className="modal-overlay" onClick={handleCloseModal}>
//           <div className="modal-content" onClick={(e) => e.stopPropagation()}>
//             <button className="close-btn" onClick={handleCloseModal}>
//               <X size={20} />
//             </button>

//             <h2 className="modal-title">Shift Exchange Details</h2>
//             <p className="modal-subtitle">Review the request</p>

//             <div className="modal-body">
//               <div className="detail-row">
//                 <div className="detail-label">Requester</div>
//                 <div className="detail-value">
//                   {selectedRequest.requesterName}
//                   {selectedRequest.requesterEmail
//                     ? ` (${selectedRequest.requesterEmail})`
//                     : ""}
//                 </div>
//               </div>

//               <div className="detail-row">
//                 <div className="detail-label">Recipient</div>
//                 <div className="detail-value">
//                   {selectedRequest.recipientName}
//                   {selectedRequest.recipientEmail
//                     ? ` (${selectedRequest.recipientEmail})`
//                     : ""}
//                 </div>
//               </div>

//               <div className="detail-row">
//                 <div className="detail-label">Requester Shift</div>
//                 <div className="detail-value">
//                   {selectedRequest.yourShift ? (
//                     <>
//                       <div>
//                         <Calendar size={14} /> {selectedRequest.yourShift.date}
//                       </div>
//                       <div>
//                         <Clock size={14} /> {selectedRequest.yourShift.time}
//                       </div>
//                       <div>
//                         <MapPin size={14} />{" "}
//                         {selectedRequest.yourShift.location}
//                       </div>
//                     </>
//                   ) : (
//                     "N/A"
//                   )}
//                 </div>
//               </div>

//               <div className="detail-row">
//                 <div className="detail-label">Return Shift</div>
//                 <div className="detail-value">
//                   {selectedRequest.theirShift ? (
//                     <>
//                       <div>
//                         <Calendar size={14} />{" "}
//                         {selectedRequest.theirShift.date}
//                       </div>
//                       <div>
//                         <Clock size={14} /> {selectedRequest.theirShift.time}
//                       </div>
//                       <div>
//                         <MapPin size={14} />{" "}
//                         {selectedRequest.theirShift.location}
//                       </div>
//                     </>
//                   ) : (
//                     "N/A"
//                   )}
//                 </div>
//               </div>

//               {selectedRequest.reason && (
//                 <div className="detail-row">
//                   <div className="detail-label">Reason</div>
//                   <div className="detail-value">{selectedRequest.reason}</div>
//                 </div>
//               )}

//               <div className="detail-row">
//                 <div className="detail-label">Status</div>
//                 <div className="detail-value">{selectedRequest.status}</div>
//               </div>

//               <div className="detail-row">
//                 <div className="detail-label">Created</div>
//                 <div className="detail-value">
//                   {new Date(selectedRequest.timestamp).toLocaleString()}
//                 </div>
//               </div>

//               <div className="modal-actions">
//                 <button className="close-modal-btn" onClick={handleCloseModal}>
//                   Close
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// export default ViewShiftExchange;














// src/pages/ViewShiftExchange.jsx
import React, { useState, useEffect, useCallback } from "react";
import { FileText, User, Calendar, X, MapPin, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import openSocket from "socket.io-client";
import "../styles/ViewShiftExchange.scss";

/* ===========================
   SOCKET CLIENT (single instance in this file)
   =========================== */
const socket = openSocket("http://localhost:3100", {
  transports: ["websocket"],
  withCredentials: true,
});

/* ===========================
   API + HELPERS
   =========================== */
const API_BASE_URL = "http://localhost:3100/api/v1";
const EXCHANGE_API_BASE = `${API_BASE_URL}/shift-exchanges`;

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

/* Convert start/end UTC timestamps to "HH:MM AM – HH:MM PM" */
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

// Map loc_id to readable names (adjust to match your DB)
const LOCATION_LABELS = {
  1: "iCenter",
  2: "Library",
  3: "Computer Lab",
  4: "Lecture Hall",
};

const deriveLocationFromShift = (shift) => {
  if (!shift) return "Unknown";
  const locId =
    shift.schedule?.loc_id ??
    shift.schedule?.location_id ??
    shift.loc_id ??
    shift.location_id ??
    null;

  if (locId && LOCATION_LABELS[locId]) return LOCATION_LABELS[locId];
  if (locId) return `Location #${locId}`;
  return "Unknown";
};

const getExchangeCampus = (ex, assistantCampusMap) => {
  let rawCampus =
    ex.campus ||
    ex.campusName ||
    ex.Campus ||
    ex.requester?.campus ||
    ex.requester?.campusName ||
    ex.requester?.Campus ||
    ex.requester?.campus_name ||
    ex.requester?.location?.campus ||
    ex.shifts?.schedule?.campus ||
    ex.shifts?.schedule?.Campus ||
    ex.shifts?.schedule?.campus_name ||
    "";

  if (!rawCampus) {
    const requesterId =
      ex.requester_id ||
      ex.requester?.stud_Assistance_id ||
      ex.requester?.assistant_id ||
      ex.requester?.studentAssistant_id ||
      ex.requester?.id ||
      ex.studentAssistant_id;

    if (requesterId && assistantCampusMap[requesterId]) {
      rawCampus = assistantCampusMap[requesterId];
    }
  }

  const campus = rawCampus.toString().trim().toUpperCase();

  console.log(
    "[ViewShiftExchange] exchange_id:",
    ex.exchange_id,
    "campus from record/map:",
    campus || "not available"
  );

  return campus;
};

function ViewShiftExchange() {
  const navigate = useNavigate();

  const [campus, setCampus] = useState(""); // admin campus
  const [assistantCampusMap, setAssistantCampusMap] = useState({});
  const [shiftExchanges, setShiftExchanges] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  /* ===========================
     LOAD ADMIN CAMPUS
     =========================== */
  useEffect(() => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      const adminCampus =
        storedUser.campus ||
        storedUser.adminCampus ||
        storedUser.campusName ||
        localStorage.getItem("campus") ||
        "";

      const campusUpper = adminCampus.toString().trim().toUpperCase();
      setCampus(campusUpper);
      console.log("[ViewShiftExchange] Admin campus:", campusUpper);
    } catch (err) {
      console.error(
        "[ViewShiftExchange] Failed to read user from localStorage",
        err
      );
      setCampus("");
    }
  }, []);

  /* ===========================
     FETCH ASSISTANTS + EXCHANGES
     =========================== */
  const loadShiftExchanges = useCallback(async () => {
    if (!campus) return;

    console.log("[ViewShiftExchange] Reloading shift exchanges…");

    const headers = getAuthHeaders();

    try {
      // Load all student assistants to build campus map
      let campusMap = {};
      try {
        const saRes = await fetch(
          `${API_BASE_URL}/student-assistants/displayAllStudentAssistants`,
          {
            method: "GET",
            headers,
            credentials: "include",
          }
        );

        if (saRes.ok) {
          const saBody = await saRes.json();
          const assistants = Array.isArray(saBody)
            ? saBody
            : saBody.data || [];

          assistants.forEach((sa) => {
            const id =
              sa.stud_Assistance_id ||
              sa.studentAssistant_id ||
              sa.assistant_id ||
              sa.id;

            if (!id) return;

            const rawCampus =
              sa.campus || sa.Campus || sa.campus_name || sa.campusName || "";

            const cUpper = rawCampus.toString().trim().toUpperCase();
            if (cUpper) {
              campusMap[id] = cUpper;
            }
          });
        } else {
          console.warn(
            "[ViewShiftExchange] Failed to load student assistants, status:",
            saRes.status
          );
        }
      } catch (err) {
        console.error("[ViewShiftExchange] Error loading assistants:", err);
      }

      setAssistantCampusMap(campusMap);

      // Load all shift exchanges
      const res = await fetch(`${EXCHANGE_API_BASE}/all`, {
        method: "GET",
        headers,
        credentials: "include",
      });

      if (!res.ok) {
        console.error("Failed to load shift exchanges");
        setShiftExchanges([]);
        return;
      }

      const body = await res.json();
      const raw = body.data || [];

      const filteredRaw = raw.filter((ex) => {
        const exCampus = getExchangeCampus(ex, campusMap);
        if (!exCampus) return false;
        return exCampus.includes(campus) || campus.includes(exCampus);
      });

      const mapped = filteredRaw
        .map((ex) => {
          const requesterName = ex.requester?.name || "Unknown";
          const requesterEmail = ex.requester?.user?.email || "";

          const accepterName =
            ex.accepter?.name ||
            (ex.specific_assistant_id
              ? "Specific assistant"
              : "Pending / Broadcast");
          const accepterEmail = ex.accepter?.user?.email || "";

          const mainShift = ex.shifts || null;
          const returnShift = ex.return_shift || null;

          const mainDate = mainShift?.shift_date
            ? new Date(mainShift.shift_date).toISOString().slice(0, 10)
            : "";
          const mainTime = formatTimeRange(
            mainShift?.start_time,
            mainShift?.end_time
          );
          const mainLoc = deriveLocationFromShift(mainShift);

          const retDate = returnShift?.shift_date
            ? new Date(returnShift.shift_date).toISOString().slice(0, 10)
            : "";
          const retTime = formatTimeRange(
            returnShift?.start_time,
            returnShift?.end_time
          );
          const retLoc = deriveLocationFromShift(returnShift);

          return {
            id: ex.exchange_id,
            requesterName,
            requesterEmail,
            recipientName: accepterName,
            recipientEmail: accepterEmail,
            campus: getExchangeCampus(ex, campusMap),
            yourShift: mainShift
              ? { date: mainDate, time: mainTime, location: mainLoc }
              : null,
            theirShift: returnShift
              ? { date: retDate, time: retTime, location: retLoc }
              : null,
            status: ex.shift_Exchange_status || "PENDING",
            reason: ex.reason || "",
            timestamp:
              ex.created_Date || ex.updatedAt || new Date().toISOString(),
          };
        })
        .sort(
          (a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );

      setShiftExchanges(mapped);
    } catch (err) {
      console.error("[ViewShiftExchange] Error fetching shift exchanges:", err);
      setShiftExchanges([]);
    }
  }, [campus]);

  // Initial load once campus is known
  useEffect(() => {
    if (!campus) return;
    loadShiftExchanges();
  }, [campus, loadShiftExchanges]);

  /* ===========================
     POLLING FALLBACK (no backend change needed)
     =========================== */
  useEffect(() => {
    if (!campus) return;
    // every 5 seconds, reload the list
    const id = setInterval(() => {
      loadShiftExchanges();
    }, 5000);

    return () => clearInterval(id);
  }, [campus, loadShiftExchanges]);

  /* ===========================
     SOCKET: listen for newNotification (if backend ever hooks it up)
     =========================== */
  useEffect(() => {
    const handleConnect = () => {
      console.log(
        "[ViewShiftExchange] socket connected on ViewShiftExchange:",
        socket.id
      );
    };

    const handleNewNotification = (notification) => {
      console.log(
        "[ViewShiftExchange] newNotification received on page:",
        notification
      );
      // Any notification from backend → reload table
      loadShiftExchanges();
    };

    const handleError = (err) => {
      console.log("[ViewShiftExchange] socket error:", err);
    };

    socket.on("connect", handleConnect);
    socket.on("newNotification", handleNewNotification);
    socket.on("connect_error", handleError);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("newNotification", handleNewNotification);
      socket.off("connect_error", handleError);
    };
  }, [loadShiftExchanges]);

  /* ===========================
     UI HANDLERS
     =========================== */
  const handleViewDetails = (request) => {
    setSelectedRequest(request);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedRequest(null);
  };

  /* ===========================
     RENDER
     =========================== */
  return (
    <div className="shift-exchange-page">
      <div className="page-header">
        <button
          className="back-btn"
          onClick={() => navigate(-1)}
          aria-label="Back"
        >
          ← Back
        </button>
        <div>
          <h1 className="page-title">All Shift Exchanges</h1>
          <p className="page-subtitle">
            Manage shift swap requests between student assistants
          </p>
          <p className="page-subtitle">
            Showing exchanges for campus:{" "}
            <strong>{campus || "Unknown"}</strong>
          </p>
        </div>
      </div>

      <div className="exchange-table-container">
        <table className="exchange-table">
          <thead>
            <tr>
              <th>Requester</th>
              <th>Recipient</th>
              <th>Requester Shift</th>
              <th>Return Shift</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {shiftExchanges.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", color: "#888" }}>
                  No shift exchanges found.
                </td>
              </tr>
            ) : (
              shiftExchanges.map((exchange) => (
                <tr key={exchange.id}>
                  {/* Requester */}
                  <td>
                    <div className="student-info">
                      <User size={16} color="#6b7280" />
                      <span>
                        {exchange.requesterName}
                        {exchange.requesterEmail
                          ? ` (${exchange.requesterEmail})`
                          : ""}
                      </span>
                    </div>
                  </td>

                  {/* Recipient */}
                  <td>
                    <div className="student-info">
                      <User size={16} color="#6b7280" />
                      <span>
                        {exchange.recipientName}
                        {exchange.recipientEmail
                          ? ` (${exchange.recipientEmail})`
                          : ""}
                      </span>
                    </div>
                  </td>

                  {/* Requester Shift */}
                  <td>
                    {exchange.yourShift
                      ? `${exchange.yourShift.date} ${exchange.yourShift.time}`
                      : "—"}
                  </td>

                  {/* Return Shift */}
                  <td>
                    {exchange.theirShift
                      ? `${exchange.theirShift.date} ${exchange.theirShift.time}`
                      : "—"}
                  </td>

                  {/* Status */}
                  <td>
                    <span
                      className={`status-badge ${exchange.status.toLowerCase()}`}
                    >
                      {exchange.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td>
                    <button
                      className="view-details-btn"
                      onClick={() => handleViewDetails(exchange)}
                    >
                      <FileText size={14} /> View Details
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal for Shift Exchange Details */}
      {isModalOpen && selectedRequest && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={handleCloseModal}>
              <X size={20} />
            </button>

            <h2 className="modal-title">Shift Exchange Details</h2>
            <p className="modal-subtitle">Review the request</p>

            <div className="modal-body">
              <div className="detail-row">
                <div className="detail-label">Requester</div>
                <div className="detail-value">
                  {selectedRequest.requesterName}
                  {selectedRequest.requesterEmail
                    ? ` (${selectedRequest.requesterEmail})`
                    : ""}
                </div>
              </div>

              <div className="detail-row">
                <div className="detail-label">Recipient</div>
                <div className="detail-value">
                  {selectedRequest.recipientName}
                  {selectedRequest.recipientEmail
                    ? ` (${selectedRequest.recipientEmail})`
                    : ""}
                </div>
              </div>

              <div className="detail-row">
                <div className="detail-label">Requester Shift</div>
                <div className="detail-value">
                  {selectedRequest.yourShift ? (
                    <>
                      <div>
                        <Calendar size={14} /> {selectedRequest.yourShift.date}
                      </div>
                      <div>
                        <Clock size={14} /> {selectedRequest.yourShift.time}
                      </div>
                      <div>
                        <MapPin size={14} />{" "}
                        {selectedRequest.yourShift.location}
                      </div>
                    </>
                  ) : (
                    "N/A"
                  )}
                </div>
              </div>

              <div className="detail-row">
                <div className="detail-label">Return Shift</div>
                <div className="detail-value">
                  {selectedRequest.theirShift ? (
                    <>
                      <div>
                        <Calendar size={14} />{" "}
                        {selectedRequest.theirShift.date}
                      </div>
                      <div>
                        <Clock size={14} /> {selectedRequest.theirShift.time}
                      </div>
                      <div>
                        <MapPin size={14} />{" "}
                        {selectedRequest.theirShift.location}
                      </div>
                    </>
                  ) : (
                    "N/A"
                  )}
                </div>
              </div>

              {selectedRequest.reason && (
                <div className="detail-row">
                  <div className="detail-label">Reason</div>
                  <div className="detail-value">{selectedRequest.reason}</div>
                </div>
              )}

              <div className="detail-row">
                <div className="detail-label">Status</div>
                <div className="detail-value">{selectedRequest.status}</div>
              </div>

              <div className="detail-row">
                <div className="detail-label">Created</div>
                <div className="detail-value">
                  {new Date(selectedRequest.timestamp).toLocaleString()}
                </div>
              </div>

              <div className="modal-actions">
                <button className="close-modal-btn" onClick={handleCloseModal}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ViewShiftExchange;
