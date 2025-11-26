// // src/pages/ShiftExchange.jsx
// import React, { useState, useEffect } from "react";
// import { ArrowLeft, Clock, MapPin } from "lucide-react";
// import "../styles/ShiftExchange.scss";

// /* ===========================
//    API + AUTH HELPERS
//    =========================== */
// const SA_API_BASE = "http://localhost:3100/api/v1/student-assistants";
// const SHIFT_API_BASE = "http://localhost:3100/api/v1/shifts";
// const EXCHANGE_API_BASE = "http://localhost:3100/api/v1/shift-exchanges";

// const LOCATION_LABELS = {
//   1: "iCenter",
//   2: "Library",
//   3: "Computer Lab",
//   4: "Lecture Hall",
// };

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

// const deriveLocation = (shift) => {
//   const locId =
//     shift?.schedule?.loc_id ??
//     shift?.schedule?.location_id ??
//     shift?.loc_id ??
//     shift?.location_id ??
//     null;

//   if (locId && LOCATION_LABELS[locId]) return LOCATION_LABELS[locId];
//   if (locId) return `Location #${locId}`;
//   return "iCenter";
// };

// /* ===========================
//    NOTIFICATION HELPERS (UI-only)
//    =========================== */
// const addAdminNotification = (message) => {
//   const item = {
//     id: Date.now(),
//     type: "shift-exchange",
//     message,
//     timestamp: new Date().toLocaleString(),
//     read: false,
//   };
//   const list = JSON.parse(localStorage.getItem("adminNotifications")) || [];
//   localStorage.setItem("adminNotifications", JSON.stringify([item, ...list]));
// };

// const addStudentNotification = (target, message) => {
//   const item = {
//     id: Date.now(),
//     to: target,
//     type: "shift-exchange",
//     subject: "Shift Exchange",
//     message,
//     timestamp: new Date().toLocaleString(),
//     read: false,
//   };
//   const list = JSON.parse(localStorage.getItem("studentNotifications")) || [];
//   localStorage.setItem("studentNotifications", JSON.stringify([item, ...list]));
// };

// const getCurrentStudentName = () => {
//   const saved =
//     JSON.parse(localStorage.getItem("currentUser") || "null") ||
//     JSON.parse(localStorage.getItem("user") || "null");
//   return saved?.name || "You";
// };

// /* Encode colleague's shift id into reason text so we can
//    recover it later on the receiver side, without changing backend. */
// const encodeReason = (plainReason, colleagueShiftId) => {
//   const base = (plainReason || "").trim();
//   return `${base}||returnShiftId=${colleagueShiftId}`;
// };

// const decodeReason = (rawReason) => {
//   if (!rawReason) return { display: "", returnShiftId: null };
//   const [display, meta] = rawReason.split("||");
//   let returnShiftId = null;

//   if (meta && meta.startsWith("returnShiftId=")) {
//     const id = parseInt(meta.replace("returnShiftId=", ""), 10);
//     if (!Number.isNaN(id)) returnShiftId = id;
//   }

//   return { display: display || "", returnShiftId };
// };

// export default function ShiftExchange() {
//   const [activeTab, setActiveTab] = useState("send"); // 'send' | 'received'

//   // send form state
//   const [selectedYourShift, setSelectedYourShift] = useState("");
//   const [selectedColleagueShift, setSelectedColleagueShift] = useState("");
//   const [message, setMessage] = useState("");

//   const [status, setStatus] = useState("");
//   const [isSending, setIsSending] = useState(false);
//   const [loadingShifts, setLoadingShifts] = useState(false);

//   // loaded from backend
//   const [yourShifts, setYourShifts] = useState([]);
//   const [colleagueShifts, setColleagueShifts] = useState([]);
//   const [sentRequests, setSentRequests] = useState([]);
//   const [receivedRequests, setReceivedRequests] = useState([]);

//   // share with everyone
//   const [shareShiftId, setShareShiftId] = useState("");
//   const [sharedShifts, setSharedShifts] = useState([]);
//   const [postedShifts, setPostedShifts] = useState([]);

//   useEffect(() => {
//     const loadEverything = async () => {
//       try {
//         setLoadingShifts(true);
//         setStatus("");

//         const myShifts = await loadYourUpcomingShifts();
//         await loadColleagueUpcomingShifts();

//         await Promise.all([
//           loadMyExchanges(),
//           loadPendingRequests(myShifts),
//         ]);
//       } catch (err) {
//         console.error("Error bootstrapping shift exchange:", err);
//         setStatus(`❌ ${err.message || "Failed to load shift exchange data."}`);
//       } finally {
//         setLoadingShifts(false);
//       }
//     };

//     loadEverything();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   /* ===========================
//      LOADERS
//      =========================== */

//   const loadYourUpcomingShifts = async () => {
//     const res = await fetch(`${SA_API_BASE}/myShifts`, {
//       method: "GET",
//       headers: getAuthHeaders(),
//       credentials: "include",
//     });

//     if (!res.ok) {
//       console.warn("Failed to load your shifts.");
//       setYourShifts([]);
//       return [];
//     }

//     const data = await res.json();
//     const rawShifts = Array.isArray(data.data) ? data.data : [];

//     const today = new Date();
//     today.setHours(0, 0, 0, 0);

//     const normalised = rawShifts
//       .filter((s) => {
//         const d = new Date(s.shift_date);
//         if (Number.isNaN(d.getTime())) return false;
//         return d >= today;
//       })
//       .map((s) => {
//         const d = new Date(s.shift_date);
//         const dateStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
//           d.getDate()
//         )}`;
//         const time = formatTimeRange(s.start_time, s.end_time);
//         const locationName = deriveLocation(s);

//         return {
//           id: s.shift_id,
//           date: dateStr,
//           time,
//           location: locationName,
//         };
//       });

//     setYourShifts(normalised);
//     if (!shareShiftId && normalised.length > 0) {
//       setShareShiftId(normalised[0].id);
//     }

//     return normalised;
//   };

//   const loadColleagueUpcomingShifts = async () => {
//     const res = await fetch(`${SA_API_BASE}/studentsInMyLocation`, {
//       method: "GET",
//       headers: getAuthHeaders(),
//       credentials: "include",
//     });

//     if (!res.ok) {
//       console.warn("Could not load students in my location.");
//       setColleagueShifts([]);
//       return;
//     }

//     const data = await res.json();
//     const students = Array.isArray(data.data) ? data.data : [];

//     if (students.length === 0) {
//       setColleagueShifts([]);
//       return;
//     }

//     const today = new Date();
//     const year = today.getFullYear();
//     const month = today.getMonth() + 1;

//     const all = await Promise.all(
//       students.map(async (stu) => {
//         try {
//           const resp = await fetch(
//             `${SHIFT_API_BASE}/student/${stu.stud_Assistance_id}?year=${year}&month=${month}`,
//             {
//               method: "GET",
//               headers: getAuthHeaders(),
//               credentials: "include",
//             }
//           );

//           if (!resp.ok) return [];

//           const body = await resp.json();
//           const shifts = body.shifts || body.data || [];

//           return shifts
//             .filter((s) => {
//               const d = new Date(s.shift_date);
//               if (Number.isNaN(d.getTime())) return false;
//               return d >= today;
//             })
//             .map((s) => {
//               const d = new Date(s.shift_date);
//               const dateStr = `${d.getFullYear()}-${pad(
//                 d.getMonth() + 1
//               )}-${pad(d.getDate())}`;
//               const time = formatTimeRange(s.start_time, s.end_time);
//               const locationName = deriveLocation(s);

//               return {
//                 id: `c-${stu.stud_Assistance_id}-${s.shift_id}`,
//                 shiftId: s.shift_id,
//                 studentId: stu.stud_Assistance_id,
//                 who: stu.name,
//                 date: dateStr,
//                 time,
//                 location: locationName,
//               };
//             });
//         } catch (err) {
//           console.warn("Error loading colleague shifts:", err);
//           return [];
//         }
//       })
//     );

//     setColleagueShifts(all.flat());
//   };

//   const loadMyExchanges = async () => {
//     const res = await fetch(`${EXCHANGE_API_BASE}/my-exchanges`, {
//       method: "GET",
//       headers: getAuthHeaders(),
//       credentials: "include",
//     });

//     if (!res.ok) {
//       console.warn("Failed to load my exchanges.");
//       setSentRequests([]);
//       setSharedShifts([]);
//       return;
//     }

//     const data = await res.json();
//     const raw = data.data || [];
//     const meName = getCurrentStudentName();

//     const mapped = raw.map((ex) => {
//       const shift = ex.shifts;
//       const returnShift = ex.return_shift;
//       const requesterName = ex.requester?.name || "Unknown";
//       const accepterName = ex.accepter?.name || "Pending";

//       const withName =
//         requesterName === meName ? accepterName : requesterName;

//       const { display: displayReason } = decodeReason(ex.reason);

//       const their = shift
//         ? {
//             date: shift.shift_date
//               ? new Date(shift.shift_date).toISOString().slice(0, 10)
//               : "",
//             time: formatTimeRange(shift.start_time, shift.end_time),
//             location: deriveLocation(shift),
//           }
//         : null;

//       const yours = returnShift
//         ? {
//             date: returnShift.shift_date
//               ? new Date(returnShift.shift_date).toISOString().slice(0, 10)
//               : "",
//             time: formatTimeRange(returnShift.start_time, returnShift.end_time),
//             location: deriveLocation(returnShift),
//           }
//         : null;

//       const isBroadcast = !ex.specific_assistant_id;

//       return {
//         id: ex.exchange_id,
//         status: ex.shift_Exchange_status,
//         with: withName,
//         their,
//         yours,
//         message: displayReason,
//         isBroadcast,
//       };
//     });

//     setSentRequests(mapped);

//     const shared = mapped
//       .filter((ex) => ex.isBroadcast && ex.status === "PENDING" && ex.their)
//       .map((ex) => ({
//         id: ex.id,
//         date: ex.their.date,
//         time: ex.their.time,
//         location: ex.their.location,
//         who: "You",
//       }));

//     setSharedShifts(shared);
//   };

//   const loadPendingRequests = async (myShiftsOverride = null) => {
//     const res = await fetch(`${EXCHANGE_API_BASE}/pending`, {
//       method: "GET",
//       headers: getAuthHeaders(),
//       credentials: "include",
//     });

//     if (!res.ok) {
//       console.warn("Failed to load pending shift exchanges.");
//       setReceivedRequests([]);
//       setPostedShifts([]);
//       return;
//     }

//     const data = await res.json();
//     const raw = data.data || [];
//     const myShifts = myShiftsOverride || yourShifts;

//     const mapped = raw.map((ex) => {
//       const shift = ex.shifts;
//       const date = shift?.shift_date
//         ? new Date(shift.shift_date).toISOString().slice(0, 10)
//         : "";
//       const time = formatTimeRange(shift?.start_time, shift?.end_time);
//       const location = deriveLocation(shift);

//       const { display: displayReason, returnShiftId } = decodeReason(ex.reason);

//       const preSelected =
//         myShifts.find((s) => s.id === returnShiftId) || null;

//       const isBroadcast = !ex.specific_assistant_id;

//       return {
//         id: ex.exchange_id,
//         status: ex.shift_Exchange_status,
//         fromName: ex.requester?.name || "Unknown",
//         reason: displayReason,
//         theirShift: { date, time, location },
//         selectedReturnShiftId: preSelected ? preSelected.id : "",
//         isBroadcast,
//       };
//     });

//     setReceivedRequests(mapped);

//     const posted = mapped
//       .filter((ex) => ex.isBroadcast && ex.status === "PENDING")
//       .map((ex) => ({
//         id: ex.id,
//         date: ex.theirShift.date,
//         time: ex.theirShift.time,
//         location: ex.theirShift.location,
//         who: ex.fromName,
//       }));

//     setPostedShifts(posted);
//   };

//   const refreshAll = async () => {
//     const myShifts = await loadYourUpcomingShifts();
//     await loadColleagueUpcomingShifts();
//     await Promise.all([loadMyExchanges(), loadPendingRequests(myShifts)]);
//   };

//   /* ===========================
//      ACTIONS – SEND / APPROVE / REJECT / SHARE
//      =========================== */

//   const handleSendRequest = async (e) => {
//     e.preventDefault();
//     setStatus("");

//     if (!selectedYourShift || !selectedColleagueShift) {
//       setStatus("❌ Please select both your shift and a colleague shift.");
//       return;
//     }

//     const y = yourShifts.find(
//       (s) => String(s.id) === String(selectedYourShift)
//     );
//     const c = colleagueShifts.find(
//       (s) => String(s.id) === String(selectedColleagueShift)
//     );

//     if (!y || !c) {
//       setStatus("❌ Selected shifts could not be found.");
//       return;
//     }

//     try {
//       setIsSending(true);

//       const encoded = encodeReason(message, c.shiftId);

//       const res = await fetch(EXCHANGE_API_BASE, {
//         method: "POST",
//         headers: getAuthHeaders(),
//         credentials: "include",
//         body: JSON.stringify({
//           shiftFK_id: y.id,
//           specific_assistant_id: c.studentId,
//           reason: encoded,
//         }),
//       });

//       const data = await res.json();
//       if (!res.ok || !data.success) {
//         throw new Error(data.message || "Failed to send exchange request.");
//       }

//       const whoSent = getCurrentStudentName();
//       addAdminNotification(
//         `${whoSent} sent a shift exchange request to ${c.who} | Your: ${y.date} ${y.time} (${y.location}) ⇄ Their: ${c.date} ${c.time} (${c.location})`
//       );
//       addStudentNotification(
//         c.who,
//         `${whoSent} requested to exchange shifts with you. Their shift: ${y.date} ${y.time} (${y.location}).`
//       );

//       setStatus("✅ Shift exchange request sent successfully!");
//       setSelectedYourShift("");
//       setSelectedColleagueShift("");
//       setMessage("");

//       await refreshAll();
//     } catch (err) {
//       console.error("Send exchange error:", err);
//       setStatus(`❌ ${err.message || "Could not send shift exchange."}`);
//     } finally {
//       setIsSending(false);
//     }
//   };

//   const handleApproveRequest = async (exchangeId) => {
//     const req = receivedRequests.find((r) => r.id === exchangeId);
//     if (!req) return;

//     if (!req.selectedReturnShiftId) {
//       setStatus("❌ Please select one of your shifts to swap.");
//       return;
//     }

//     try {
//       setIsSending(true);
//       setStatus("");

//       const res = await fetch(`${EXCHANGE_API_BASE}/${exchangeId}/respond`, {
//         method: "PUT",
//         headers: getAuthHeaders(),
//         credentials: "include",
//         body: JSON.stringify({
//           status: "ACCEPTED",
//           return_shift_id: req.selectedReturnShiftId,
//         }),
//       });

//       const data = await res.json();
//       if (!res.ok || !data.success) {
//         throw new Error(
//           data.message || "Failed to approve shift exchange request."
//         );
//       }

//       const who = getCurrentStudentName();
//       addAdminNotification(
//         `${who} ACCEPTED a shift exchange from ${req.fromName} | Their: ${req.theirShift.date} ${req.theirShift.time} (${req.theirShift.location})`
//       );
//       addStudentNotification(
//         req.fromName,
//         `Your shift exchange request to ${who} was ACCEPTED.`
//       );

//       setStatus("✅ Shift exchange request approved!");
//       await refreshAll();
//     } catch (err) {
//       console.error("Approve exchange error:", err);
//       setStatus(`❌ ${err.message || "Could not approve shift exchange."}`);
//     } finally {
//       setIsSending(false);
//     }
//   };

//   const handleRejectRequest = async (exchangeId) => {
//     const req = receivedRequests.find((r) => r.id === exchangeId);
//     if (!req) return;

//     try {
//       setIsSending(true);
//       setStatus("");

//       const res = await fetch(`${EXCHANGE_API_BASE}/${exchangeId}/respond`, {
//         method: "PUT",
//         headers: getAuthHeaders(),
//         credentials: "include",
//         body: JSON.stringify({ status: "REJECTED" }),
//       });

//       const data = await res.json();
//       if (!res.ok || !data.success) {
//         throw new Error(
//           data.message || "Failed to reject shift exchange request."
//         );
//       }

//       const who = getCurrentStudentName();
//       addAdminNotification(
//         `${who} REJECTED a shift exchange from ${req.fromName} | Their: ${req.theirShift.date} ${req.theirShift.time} (${req.theirShift.location})`
//       );
//       addStudentNotification(
//         req.fromName,
//         `Your shift exchange request to ${who} was REJECTED.`
//       );

//       setStatus("❌ Shift exchange request rejected.");
//       await refreshAll();
//     } catch (err) {
//       console.error("Reject exchange error:", err);
//       setStatus(`❌ ${err.message || "Could not reject shift exchange."}`);
//     } finally {
//       setIsSending(false);
//     }
//   };

//   // NOTE: this function no longer expects an event — it's called directly by the share button
//   const handleShare = async () => {
//     setStatus("");

//     const y = yourShifts.find((s) => String(s.id) === String(shareShiftId));
//     if (!y) {
//       setStatus("❌ Please select a shift to share.");
//       return;
//     }

//     try {
//       setIsSending(true);

//       const res = await fetch(`${EXCHANGE_API_BASE}/broadcast`, {
//         method: "POST",
//         headers: getAuthHeaders(),
//         credentials: "include",
//         body: JSON.stringify({
//           shiftFK_id: y.id,
//           reason: "Shared shift with everyone",
//         }),
//       });

//       const data = await res.json();
//       if (!res.ok || !data.success) {
//         throw new Error(data.message || "Failed to share shift with everyone.");
//       }

//       const who = getCurrentStudentName();

//       addAdminNotification(
//         `${who} shared a shift with everyone: ${y.date} ${y.time} (${y.location})`
//       );

//       setStatus("✅ Shift shared with everyone.");

//       await refreshAll();
//     } catch (err) {
//       console.error("Share broadcast error:", err);
//       setStatus(`❌ ${err.message || "Could not share shift."}`);
//     } finally {
//       setIsSending(false);
//     }
//   };

//   /* ===========================
//      RENDER
//      =========================== */

//   return (
//     <div className="shiftx-shell">
//       <div className="shiftx-head">
//         <button
//           className="back"
//           onClick={() => window.history.back()}
//           aria-label="Back"
//           type="button"
//         >
//           <ArrowLeft size={18} />
//         </button>
//         <h2>Shift Exchange</h2>
//         <span className="ghost" />
//       </div>

//       <div className="shiftx-tabs">
//         <button
//           className={`tab ${activeTab === "send" ? "active" : ""}`}
//           onClick={() => setActiveTab("send")}
//           type="button"
//         >
//           Send Request
//         </button>
//         <button
//           className={`tab ${activeTab === "received" ? "active" : ""}`}
//           onClick={() => setActiveTab("received")}
//           type="button"
//         >
//           Received Requests
//         </button>
//       </div>

//       {activeTab === "send" && (
//         <>
//           <section className="card send-card">
//             <h3>Shift Exchange Request</h3>

//             {loadingShifts && <div className="loading-note">Loading shifts…</div>}

//             <form className="form" onSubmit={handleSendRequest}>
//               <div className="field">
//                 <label>Your Shift</label>
//                 <select
//                   value={selectedYourShift}
//                   onChange={(e) => setSelectedYourShift(e.target.value)}
//                   required
//                 >
//                   <option value="">Select your shift</option>
//                   {yourShifts.map((s) => (
//                     <option key={s.id} value={s.id}>
//                       {s.date} • {s.time} • {s.location}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="field">
//                 <label>Colleague’s Available Shifts</label>
//                 <select
//                   value={selectedColleagueShift}
//                   onChange={(e) => setSelectedColleagueShift(e.target.value)}
//                   required
//                 >
//                   <option value="">Select colleague shift</option>
//                   {colleagueShifts.map((s) => (
//                     <option key={s.id} value={s.id}>
//                       {s.who}: {s.date} • {s.time} • {s.location}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="field">
//                 <label>Message</label>
//                 <textarea
//                   value={message}
//                   onChange={(e) => setMessage(e.target.value)}
//                   placeholder="Reason to swap…"
//                   rows={3}
//                 />
//               </div>

//               <button type="submit" className="primary" disabled={isSending}>
//                 {isSending ? "Sending…" : "SEND EXCHANGE REQUEST"}
//               </button>
//             </form>
//           </section>

//           {/* Share with Everyone - NOT a form to avoid cross-form submit issues */}
//           <section className="card share-card">
//             <h3>Share With Everyone</h3>

//             <div className="share-form">
//               <select
//                 value={shareShiftId}
//                 onChange={(e) => setShareShiftId(e.target.value)}
//               >
//                 {yourShifts.map((s) => (
//                   <option key={s.id} value={s.id}>
//                     {s.date} • {s.time} • {s.location}
//                   </option>
//                 ))}
//               </select>

//               <button
//                 className="share-btn"
//                 type="button"
//                 onClick={handleShare}
//                 disabled={isSending}
//               >
//                 {isSending ? "Sharing…" : "SHARE"}
//               </button>
//             </div>
//           </section>

//           <section className="card simple-list">
//             <h3>Shared Shifts</h3>
//             {sharedShifts.length === 0 ? (
//               <div className="empty">No shared shifts yet.</div>
//             ) : (
//               <ul className="items">
//                 {sharedShifts.map((it) => (
//                   <li key={it.id} className="item">
//                     <div className="lines">
//                       <div>
//                         <span className="dot">🗓️</span> Date: {it.date}
//                       </div>
//                       <div>
//                         <span className="dot">⏱️</span> Time: {it.time}
//                       </div>
//                       <div>
//                         <span className="dot">📍</span> Location: {it.location}
//                       </div>
//                       <div>
//                         <span className="dot">👤</span> Posted by: {it.who}
//                       </div>
//                     </div>
//                   </li>
//                 ))}
//               </ul>
//             )}
//           </section>

//           <section className="card simple-list">
//             <h3>Posted Shifts</h3>
//             {postedShifts.length === 0 ? (
//               <div className="empty">No posted shifts found.</div>
//             ) : (
//               <ul className="items">
//                 {postedShifts.map((it) => (
//                   <li key={it.id} className="item">
//                     <div className="lines">
//                       <div>
//                         <span className="dot">🗓️</span> Date: {it.date}
//                       </div>
//                       <div>
//                         <span className="dot">⏱️</span> Time: {it.time}
//                       </div>
//                       <div>
//                         <span className="dot">📍</span> Location: {it.location}
//                       </div>
//                       <div>
//                         <span className="dot">👤</span> Posted by: {it.who}
//                       </div>
//                     </div>
//                   </li>
//                 ))}
//               </ul>
//             )}
//           </section>

//           <section className="card sent-card">
//             <h3>Sent Shifts</h3>
//             {sentRequests.length === 0 ? (
//               <div className="empty">No sent requests yet.</div>
//             ) : (
//               <div className="stack">
//                 {sentRequests.map((req) => (
//                   <article
//                     key={req.id}
//                     className={`req ${req.status.toLowerCase()}`}
//                   >
//                     <div className="row between">
//                       <div className="from">
//                         <strong>With:</strong> {req.with}
//                       </div>
//                       <span className={`badge ${req.status.toLowerCase()}`}>
//                         {req.status}
//                       </span>
//                     </div>

//                     <ul className="bullets">
//                       {req.their && (
//                         <>
//                           <li>
//                             <span>🗓️</span>{" "}
//                             <strong>Their date:</strong> {req.their.date}
//                           </li>
//                           <li>
//                             <span>⏱️</span>{" "}
//                             <strong>Their time:</strong> {req.their.time}
//                           </li>
//                           <li>
//                             <span>📍</span>{" "}
//                             <strong>Their location:</strong> {req.their.location}
//                           </li>
//                         </>
//                       )}
//                       {req.yours && (
//                         <>
//                           <li>
//                             <span>🔁</span>{" "}
//                             <strong>Your date:</strong> {req.yours.date}
//                           </li>
//                           <li>
//                             <span>🕒</span>{" "}
//                             <strong>Your time:</strong> {req.yours.time}
//                           </li>
//                           <li>
//                             <span>📍</span>{" "}
//                             <strong>Your location:</strong> {req.yours.location}
//                           </li>
//                         </>
//                       )}
//                       {req.message ? (
//                         <li>
//                           <span>💬</span> <strong>Message:</strong> {req.message}
//                         </li>
//                       ) : null}
//                     </ul>
//                   </article>
//                 ))}
//               </div>
//             )}
//           </section>
//         </>
//       )}

//       {activeTab === "received" && (
//         <section className="card recv-card">
//           <h3>Received Requests</h3>

//           {receivedRequests.length === 0 ? (
//             <div className="empty">No received shift exchange requests.</div>
//           ) : (
//             <div className="stack">
//               {receivedRequests.map((r) => {
//                 const myShift = yourShifts.find(
//                   (s) => String(s.id) === String(r.selectedReturnShiftId)
//                 );

//                 return (
//                   <article key={r.id} className={`req ${r.status.toLowerCase()}`}>
//                     <div className="row between">
//                       <div className="from">
//                         <span className="muted">From:</span>{" "}
//                         <strong>{r.fromName}</strong>
//                       </div>
//                       <span className={`badge ${r.status.toLowerCase()}`}>
//                         {r.status}
//                       </span>
//                     </div>

//                     <div className="grid2">
//                       <div>
//                         <h4>Their Shift</h4>
//                         <div className="line">
//                           <Clock size={16} /> {r.theirShift.date}
//                         </div>
//                         <div className="line">
//                           <Clock size={16} /> {r.theirShift.time}
//                         </div>
//                         <div className="line">
//                           <MapPin size={16} /> {r.theirShift.location}
//                         </div>
//                       </div>
//                       <div>
//                         <h4>Your Shift (to swap)</h4>
//                         <select
//                           value={r.selectedReturnShiftId}
//                           onChange={(e) => {
//                             const value = e.target.value;
//                             setReceivedRequests((prev) =>
//                               prev.map((x) =>
//                                 x.id === r.id
//                                   ? { ...x, selectedReturnShiftId: value }
//                                   : x
//                               )
//                             );
//                           }}
//                         >
//                           <option value="">Select one of your shifts</option>
//                           {yourShifts.map((s) => (
//                             <option key={s.id} value={s.id}>
//                               {s.date} • {s.time} • {s.location}
//                             </option>
//                           ))}
//                         </select>

//                         <div className="line">
//                           <Clock size={16} /> {myShift ? myShift.date : "—"}
//                         </div>
//                         <div className="line">
//                           <Clock size={16} /> {myShift ? myShift.time : "—"}
//                         </div>
//                         <div className="line">
//                           <MapPin size={16} /> {myShift ? myShift.location : "—"}
//                         </div>
//                       </div>
//                     </div>

//                     {r.reason ? <p className="msg">{r.reason}</p> : null}

//                     {r.status === "PENDING" && (
//                       <div className="row gap">
//                         <button
//                           className="btn approve"
//                           type="button"
//                           disabled={isSending}
//                           onClick={() => handleApproveRequest(r.id)}
//                         >
//                           APPROVE
//                         </button>
//                         <button
//                           className="btn reject"
//                           type="button"
//                           disabled={isSending}
//                           onClick={() => handleRejectRequest(r.id)}
//                         >
//                           REJECT
//                         </button>
//                       </div>
//                     )}
//                   </article>
//                 );
//               })}
//             </div>
//           )}
//         </section>
//       )}

//       {status && (
//         <div className={`toast ${status.startsWith("✅") ? "ok" : "err"}`}>
//           {status}
//         </div>
//       )}
//     </div>
//   );
// }










// src/pages/ShiftExchange.jsx
import React, { useState, useEffect } from "react";
import { ArrowLeft, Clock, MapPin } from "lucide-react";
import "../styles/ShiftExchange.scss";

/* ===========================
   API + AUTH HELPERS
   =========================== */
const SA_API_BASE = "http://localhost:3100/api/v1/student-assistants";
const SHIFT_API_BASE = "http://localhost:3100/api/v1/shifts";
const EXCHANGE_API_BASE = "http://localhost:3100/api/v1/shift-exchanges";

const LOCATION_LABELS = {
  1: "iCenter",
  2: "Library",
  3: "Computer Lab",
  4: "Lecture Hall",
};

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

const deriveLocation = (shift) => {
  const locId =
    shift?.schedule?.loc_id ??
    shift?.schedule?.location_id ??
    shift?.loc_id ??
    shift?.location_id ??
    null;

  if (locId && LOCATION_LABELS[locId]) return LOCATION_LABELS[locId];
  if (locId) return `Location #${locId}`;
  return "iCenter";
};

/* ===========================
   NOTIFICATION HELPERS
   =========================== */

// current student display name
const getCurrentStudentName = () => {
  const saved =
    JSON.parse(localStorage.getItem("currentUser") || "null") ||
    JSON.parse(localStorage.getItem("user") || "null");

  return saved?.name || saved?.fullName || "You";
};

// current student campus (used so admin can filter)
const getCurrentStudentCampus = () => {
  try {
    const user =
      JSON.parse(localStorage.getItem("user") || "null") ||
      JSON.parse(localStorage.getItem("currentUser") || "null") ||
      {};
    const raw =
      user.campus ||
      user.campusName ||
      user.adminCampus ||
      localStorage.getItem("campus") ||
      "";
    return (raw || "").toString().trim().toUpperCase();
  } catch {
    return "";
  }
};

// save admin notification WITH campus info
const addAdminNotification = (message) => {
  const campus = getCurrentStudentCampus();

  const item = {
    id: Date.now(),
    type: "shift-exchange",
    message,
    timestamp: new Date().toLocaleString(),
    read: false,
    studentCampus: campus,
  };

  const list = JSON.parse(localStorage.getItem("adminNotifications") || "[]");
  const updated = [item, ...list];

  console.log("[ShiftExchange] addAdminNotification:", item);

  localStorage.setItem("adminNotifications", JSON.stringify(updated));

  // trigger storage listeners in other tabs of SAME browser
  window.dispatchEvent(
    new StorageEvent("storage", { key: "adminNotifications" })
  );
};

// student-side notification (optional)
const addStudentNotification = (target, message) => {
  const item = {
    id: Date.now(),
    to: target,
    type: "shift-exchange",
    subject: "Shift Exchange",
    message,
    timestamp: new Date().toLocaleString(),
    read: false,
  };
  const list = JSON.parse(localStorage.getItem("studentNotifications") || "[]");
  localStorage.setItem("studentNotifications", JSON.stringify([item, ...list]));
};

/* Encode colleague shift id into reason so we can decode later */
const encodeReason = (plainReason, colleagueShiftId) => {
  const base = (plainReason || "").trim();
  return `${base}||returnShiftId=${colleagueShiftId}`;
};

const decodeReason = (rawReason) => {
  if (!rawReason) return { display: "", returnShiftId: null };
  const [display, meta] = rawReason.split("||");
  let returnShiftId = null;

  if (meta && meta.startsWith("returnShiftId=")) {
    const id = parseInt(meta.replace("returnShiftId=", ""), 10);
    if (!Number.isNaN(id)) returnShiftId = id;
  }

  return { display: display || "", returnShiftId };
};

export default function ShiftExchange() {
  const [activeTab, setActiveTab] = useState("send"); // 'send' | 'received'

  // send form
  const [selectedYourShift, setSelectedYourShift] = useState("");
  const [selectedColleagueShift, setSelectedColleagueShift] = useState("");
  const [message, setMessage] = useState("");

  const [status, setStatus] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [loadingShifts, setLoadingShifts] = useState(false);

  // data from backend
  const [yourShifts, setYourShifts] = useState([]);
  const [colleagueShifts, setColleagueShifts] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);

  // share with everyone
  const [shareShiftId, setShareShiftId] = useState("");
  const [sharedShifts, setSharedShifts] = useState([]);
  const [postedShifts, setPostedShifts] = useState([]);

  useEffect(() => {
    const loadEverything = async () => {
      try {
        setLoadingShifts(true);
        setStatus("");

        const myShifts = await loadYourUpcomingShifts();
        await loadColleagueUpcomingShifts();
        await Promise.all([loadMyExchanges(), loadPendingRequests(myShifts)]);
      } catch (err) {
        console.error("Error bootstrapping shift exchange:", err);
        setStatus(`❌ ${err.message || "Failed to load shift exchange data."}`);
      } finally {
        setLoadingShifts(false);
      }
    };

    loadEverything();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ===========================
     LOADERS
     =========================== */

  const loadYourUpcomingShifts = async () => {
    try {
      const res = await fetch(`${SA_API_BASE}/myShifts`, {
        method: "GET",
        headers: getAuthHeaders(),
        credentials: "include",
      });

      if (!res.ok) {
        console.warn("[ShiftExchange] Failed to load your shifts:", res.status);
        setYourShifts([]);
        return [];
      }

      const data = await res.json();
      console.log("[ShiftExchange] myShifts raw:", data);

      const rawShifts = Array.isArray(data.data) ? data.data : [];

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const normalised = rawShifts
        .filter((s) => {
          const d = new Date(s.shift_date);
          if (Number.isNaN(d.getTime())) return false;
          return d >= today;
        })
        .map((s) => {
          const d = new Date(s.shift_date);
          const dateStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
            d.getDate()
          )}`;
          const time = formatTimeRange(s.start_time, s.end_time);
          const locationName = deriveLocation(s);

          return {
            id: s.shift_id,
            date: dateStr,
            time,
            location: locationName,
          };
        });

      setYourShifts(normalised);
      if (!shareShiftId && normalised.length > 0) {
        setShareShiftId(normalised[0].id);
      }

      return normalised;
    } catch (err) {
      console.error("[ShiftExchange] Error loading your shifts:", err);
      setYourShifts([]);
      return [];
    }
  };

  const loadColleagueUpcomingShifts = async () => {
    try {
      const res = await fetch(`${SA_API_BASE}/studentsInMyLocation`, {
        method: "GET",
        headers: getAuthHeaders(),
        credentials: "include",
      });

      if (!res.ok) {
        console.warn(
          "[ShiftExchange] Could not load students in my location:",
          res.status
        );
        setColleagueShifts([]);
        return;
      }

      const data = await res.json();
      console.log("[ShiftExchange] studentsInMyLocation raw:", data);

      const students = Array.isArray(data.data) ? data.data : [];

      if (students.length === 0) {
        setColleagueShifts([]);
        return;
      }

      const today = new Date();
      const year = today.getFullYear();
      const month = today.getMonth() + 1;

      const all = await Promise.all(
        students.map(async (stu) => {
          try {
            const resp = await fetch(
              `${SHIFT_API_BASE}/student/${stu.stud_Assistance_id}?year=${year}&month=${month}`,
              {
                method: "GET",
                headers: getAuthHeaders(),
                credentials: "include",
              }
            );

            if (!resp.ok) return [];

            const body = await resp.json();
            const shifts = body.shifts || body.data || [];

            return shifts
              .filter((s) => {
                const d = new Date(s.shift_date);
                if (Number.isNaN(d.getTime())) return false;
                return d >= today;
              })
              .map((s) => {
                const d = new Date(s.shift_date);
                const dateStr = `${d.getFullYear()}-${pad(
                  d.getMonth() + 1
                )}-${pad(d.getDate())}`;
                const time = formatTimeRange(s.start_time, s.end_time);
                const locationName = deriveLocation(s);

                return {
                  id: `c-${stu.stud_Assistance_id}-${s.shift_id}`,
                  shiftId: s.shift_id,
                  studentId: stu.stud_Assistance_id,
                  who: stu.name,
                  date: dateStr,
                  time,
                  location: locationName,
                };
              });
          } catch (err) {
            console.warn("Error loading colleague shifts for", stu, err);
            return [];
          }
        })
      );

      setColleagueShifts(all.flat());
    } catch (err) {
      console.error("[ShiftExchange] Error loadColleagueUpcomingShifts:", err);
      setColleagueShifts([]);
    }
  };

  const loadMyExchanges = async () => {
    try {
      const res = await fetch(`${EXCHANGE_API_BASE}/my-exchanges`, {
        method: "GET",
        headers: getAuthHeaders(),
        credentials: "include",
      });

      if (!res.ok) {
        console.warn("[ShiftExchange] Failed to load my exchanges:", res.status);
        setSentRequests([]);
        setSharedShifts([]);
        return;
      }

      const data = await res.json();
      console.log("[ShiftExchange] my-exchanges raw:", data);

      const raw = data.data || [];
      const meName = getCurrentStudentName();

      const mapped = raw.map((ex) => {
        const shift = ex.shifts;
        const returnShift = ex.return_shift;
        const requesterName = ex.requester?.name || "Unknown";
        const accepterName = ex.accepter?.name || "Pending";

        const withName = requesterName === meName ? accepterName : requesterName;

        const { display: displayReason } = decodeReason(ex.reason);

        const their = shift
          ? {
              date: shift.shift_date
                ? new Date(shift.shift_date).toISOString().slice(0, 10)
                : "",
              time: formatTimeRange(shift.start_time, shift.end_time),
              location: deriveLocation(shift),
            }
          : null;

        const yours = returnShift
          ? {
              date: returnShift.shift_date
                ? new Date(returnShift.shift_date).toISOString().slice(0, 10)
                : "",
              time: formatTimeRange(
                returnShift.start_time,
                returnShift.end_time
              ),
              location: deriveLocation(returnShift),
            }
          : null;

        const isBroadcast = !ex.specific_assistant_id;

        return {
          id: ex.exchange_id,
          status: ex.shift_Exchange_status,
          with: withName,
          their,
          yours,
          message: displayReason,
          isBroadcast,
        };
      });

      setSentRequests(mapped);

      const shared = mapped
        .filter((ex) => ex.isBroadcast && ex.status === "PENDING" && ex.their)
        .map((ex) => ({
          id: ex.id,
          date: ex.their.date,
          time: ex.their.time,
          location: ex.their.location,
          who: "You",
        }));

      setSharedShifts(shared);
    } catch (err) {
      console.error("[ShiftExchange] Error loadMyExchanges:", err);
      setSentRequests([]);
      setSharedShifts([]);
    }
  };

  const loadPendingRequests = async (myShiftsOverride = null) => {
    try {
      const res = await fetch(`${EXCHANGE_API_BASE}/pending`, {
        method: "GET",
        headers: getAuthHeaders(),
        credentials: "include",
      });

      if (!res.ok) {
        console.warn(
          "[ShiftExchange] Failed to load pending exchanges:",
          res.status
        );
        setReceivedRequests([]);
        setPostedShifts([]);
        return;
      }

      const data = await res.json();
      console.log("[ShiftExchange] pending raw:", data);

      const raw = data.data || [];
      const myShifts = myShiftsOverride || yourShifts;

      const mapped = raw.map((ex) => {
        const shift = ex.shifts;
        const date = shift?.shift_date
          ? new Date(shift.shift_date).toISOString().slice(0, 10)
          : "";
        const time = formatTimeRange(shift?.start_time, shift?.end_time);
        const location = deriveLocation(shift);

        const { display: displayReason, returnShiftId } = decodeReason(
          ex.reason
        );

        const preSelected =
          myShifts.find((s) => s.id === returnShiftId) || null;

        const isBroadcast = !ex.specific_assistant_id;

        return {
          id: ex.exchange_id,
          status: ex.shift_Exchange_status,
          fromName: ex.requester?.name || "Unknown",
          reason: displayReason,
          theirShift: { date, time, location },
          selectedReturnShiftId: preSelected ? preSelected.id : "",
          isBroadcast,
        };
      });

      setReceivedRequests(mapped);

      const posted = mapped
        .filter((ex) => ex.isBroadcast && ex.status === "PENDING")
        .map((ex) => ({
          id: ex.id,
          date: ex.theirShift.date,
          time: ex.theirShift.time,
          location: ex.theirShift.location,
          who: ex.fromName,
        }));

      setPostedShifts(posted);
    } catch (err) {
      console.error("[ShiftExchange] Error loadPendingRequests:", err);
      setReceivedRequests([]);
      setPostedShifts([]);
    }
  };

  const refreshAll = async () => {
    const myShifts = await loadYourUpcomingShifts();
    await loadColleagueUpcomingShifts();
    await Promise.all([loadMyExchanges(), loadPendingRequests(myShifts)]);
  };

  /* ===========================
     ACTIONS
     =========================== */

  const handleSendRequest = async (e) => {
    e.preventDefault();
    setStatus("");

    if (!selectedYourShift || !selectedColleagueShift) {
      setStatus("❌ Please select both your shift and a colleague shift.");
      return;
    }

    const y = yourShifts.find((s) => String(s.id) === String(selectedYourShift));
    const c = colleagueShifts.find(
      (s) => String(s.id) === String(selectedColleagueShift)
    );

    if (!y || !c) {
      setStatus("❌ Selected shifts could not be found.");
      return;
    }

    try {
      setIsSending(true);

      const encoded = encodeReason(message, c.shiftId);

      const res = await fetch(EXCHANGE_API_BASE, {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({
          shiftFK_id: y.id,
          specific_assistant_id: c.studentId,
          reason: encoded,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to send exchange request.");
      }

      const whoSent = getCurrentStudentName();
      addAdminNotification(
        `${whoSent} sent a shift exchange request to ${c.who} | Your: ${y.date} ${y.time} (${y.location}) ⇄ Their: ${c.date} ${c.time} (${c.location})`
      );
      addStudentNotification(
        c.who,
        `${whoSent} requested to exchange shifts with you. Their shift: ${y.date} ${y.time} (${y.location}).`
      );

      setStatus("✅ Shift exchange request sent successfully!");
      setSelectedYourShift("");
      setSelectedColleagueShift("");
      setMessage("");

      await refreshAll();
    } catch (err) {
      console.error("Send exchange error:", err);
      setStatus(`❌ ${err.message || "Could not send shift exchange."}`);
    } finally {
      setIsSending(false);
    }
  };

  const handleApproveRequest = async (exchangeId) => {
    const req = receivedRequests.find((r) => r.id === exchangeId);
    if (!req) return;

    if (!req.selectedReturnShiftId) {
      setStatus("❌ Please select one of your shifts to swap.");
      return;
    }

    try {
      setIsSending(true);
      setStatus("");

      const res = await fetch(`${EXCHANGE_API_BASE}/${exchangeId}/respond`, {
        method: "PUT",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({
          status: "ACCEPTED",
          return_shift_id: req.selectedReturnShiftId,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Failed to approve shift exchange request."
        );
      }

      const who = getCurrentStudentName();
      addAdminNotification(
        `${who} ACCEPTED a shift exchange from ${req.fromName} | Their: ${req.theirShift.date} ${req.theirShift.time} (${req.theirShift.location})`
      );
      addStudentNotification(
        req.fromName,
        `Your shift exchange request to ${who} was ACCEPTED.`
      );

      setStatus("✅ Shift exchange request approved!");
      await refreshAll();
    } catch (err) {
      console.error("Approve exchange error:", err);
      setStatus(`❌ ${err.message || "Could not approve shift exchange."}`);
    } finally {
      setIsSending(false);
    }
  };

  const handleRejectRequest = async (exchangeId) => {
    const req = receivedRequests.find((r) => r.id === exchangeId);
    if (!req) return;

    try {
      setIsSending(true);
      setStatus("");

      const res = await fetch(`${EXCHANGE_API_BASE}/${exchangeId}/respond`, {
        method: "PUT",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({ status: "REJECTED" }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Failed to reject shift exchange request."
        );
      }

      const who = getCurrentStudentName();
      addAdminNotification(
        `${who} REJECTED a shift exchange from ${req.fromName} | Their: ${req.theirShift.date} ${req.theirShift.time} (${req.theirShift.location})`
      );
      addStudentNotification(
        req.fromName,
        `Your shift exchange request to ${who} was REJECTED.`
      );

      setStatus("❌ Shift exchange request rejected.");
      await refreshAll();
    } catch (err) {
      console.error("Reject exchange error:", err);
      setStatus(`❌ ${err.message || "Could not reject shift exchange."}`);
    } finally {
      setIsSending(false);
    }
  };

  const handleShare = async () => {
    setStatus("");

    const y = yourShifts.find((s) => String(s.id) === String(shareShiftId));
    if (!y) {
      setStatus("❌ Please select a shift to share.");
      return;
    }

    try {
      setIsSending(true);

      const res = await fetch(`${EXCHANGE_API_BASE}/broadcast`, {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({
          shiftFK_id: y.id,
          reason: "Shared shift with everyone",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to share shift with everyone.");
      }

      const who = getCurrentStudentName();

      addAdminNotification(
        `${who} shared a shift with everyone: ${y.date} ${y.time} (${y.location})`
      );

      setStatus("✅ Shift shared with everyone.");
      await refreshAll();
    } catch (err) {
      console.error("Share broadcast error:", err);
      setStatus(`❌ ${err.message || "Could not share shift."}`);
    } finally {
      setIsSending(false);
    }
  };

  /* ===========================
     RENDER
     =========================== */

  return (
    <div className="shiftx-shell">
      <div className="shiftx-head">
        <button
          className="back"
          onClick={() => window.history.back()}
          aria-label="Back"
          type="button"
        >
          <ArrowLeft size={18} />
        </button>
        <h2>Shift Exchange</h2>
        <span className="ghost" />
      </div>

      <div className="shiftx-tabs">
        <button
          className={`tab ${activeTab === "send" ? "active" : ""}`}
          onClick={() => setActiveTab("send")}
          type="button"
        >
          Send Request
        </button>
        <button
          className={`tab ${activeTab === "received" ? "active" : ""}`}
          onClick={() => setActiveTab("received")}
          type="button"
        >
          Received Requests
        </button>
      </div>

      {activeTab === "send" && (
        <>
          <section className="card send-card">
            <h3>Shift Exchange Request</h3>

            {loadingShifts && (
              <div className="loading-note">Loading shifts…</div>
            )}

            <form className="form" onSubmit={handleSendRequest}>
              <div className="field">
                <label>Your Shift</label>
                <select
                  value={selectedYourShift}
                  onChange={(e) => setSelectedYourShift(e.target.value)}
                  required
                >
                  <option value="">Select your shift</option>
                  {yourShifts.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.date} • {s.time} • {s.location}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Colleague’s Available Shifts</label>
                <select
                  value={selectedColleagueShift}
                  onChange={(e) => setSelectedColleagueShift(e.target.value)}
                  required
                >
                  <option value="">Select colleague shift</option>
                  {colleagueShifts.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.who}: {s.date} • {s.time} • {s.location}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Message</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Reason to swap…"
                  rows={3}
                />
              </div>

              <button type="submit" className="primary" disabled={isSending}>
                {isSending ? "Sending…" : "SEND EXCHANGE REQUEST"}
              </button>
            </form>
          </section>

          <section className="card share-card">
            <h3>Share With Everyone</h3>

            <div className="share-form">
              <select
                value={shareShiftId}
                onChange={(e) => setShareShiftId(e.target.value)}
              >
                {yourShifts.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.date} • {s.time} • {s.location}
                  </option>
                ))}
              </select>

              <button
                className="share-btn"
                type="button"
                onClick={handleShare}
                disabled={isSending}
              >
                {isSending ? "Sharing…" : "SHARE"}
              </button>
            </div>
          </section>

          <section className="card simple-list">
            <h3>Shared Shifts</h3>
            {sharedShifts.length === 0 ? (
              <div className="empty">No shared shifts yet.</div>
            ) : (
              <ul className="items">
                {sharedShifts.map((it) => (
                  <li key={it.id} className="item">
                    <div className="lines">
                      <div>
                        <span className="dot">🗓️</span> Date: {it.date}
                      </div>
                      <div>
                        <span className="dot">⏱️</span> Time: {it.time}
                      </div>
                      <div>
                        <span className="dot">📍</span> Location: {it.location}
                      </div>
                      <div>
                        <span className="dot">👤</span> Posted by: {it.who}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card simple-list">
            <h3>Posted Shifts</h3>
            {postedShifts.length === 0 ? (
              <div className="empty">No posted shifts found.</div>
            ) : (
              <ul className="items">
                {postedShifts.map((it) => (
                  <li key={it.id} className="item">
                    <div className="lines">
                      <div>
                        <span className="dot">🗓️</span> Date: {it.date}
                      </div>
                      <div>
                        <span className="dot">⏱️</span> Time: {it.time}
                      </div>
                      <div>
                        <span className="dot">📍</span> Location: {it.location}
                      </div>
                      <div>
                        <span className="dot">👤</span> Posted by: {it.who}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card sent-card">
            <h3>Sent Shifts</h3>
            {sentRequests.length === 0 ? (
              <div className="empty">No sent requests yet.</div>
            ) : (
              <div className="stack">
                {sentRequests.map((req) => (
                  <article
                    key={req.id}
                    className={`req ${req.status.toLowerCase()}`}
                  >
                    <div className="row between">
                      <div className="from">
                        <strong>With:</strong> {req.with}
                      </div>
                      <span className={`badge ${req.status.toLowerCase()}`}>
                        {req.status}
                      </span>
                    </div>

                    <ul className="bullets">
                      {req.their && (
                        <>
                          <li>
                            <span>🗓️</span>{" "}
                            <strong>Their date:</strong> {req.their.date}
                          </li>
                          <li>
                            <span>⏱️</span>{" "}
                            <strong>Their time:</strong> {req.their.time}
                          </li>
                          <li>
                            <span>📍</span>{" "}
                            <strong>Their location:</strong> {req.their.location}
                          </li>
                        </>
                      )}
                      {req.yours && (
                        <>
                          <li>
                            <span>🔁</span>{" "}
                            <strong>Your date:</strong> {req.yours.date}
                          </li>
                          <li>
                            <span>🕒</span>{" "}
                            <strong>Your time:</strong> {req.yours.time}
                          </li>
                          <li>
                            <span>📍</span>{" "}
                            <strong>Your location:</strong> {req.yours.location}
                          </li>
                        </>
                      )}
                      {req.message ? (
                        <li>
                          <span>💬</span>{" "}
                          <strong>Message:</strong> {req.message}
                        </li>
                      ) : null}
                    </ul>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {activeTab === "received" && (
        <section className="card recv-card">
          <h3>Received Requests</h3>

          {receivedRequests.length === 0 ? (
            <div className="empty">No received shift exchange requests.</div>
          ) : (
            <div className="stack">
              {receivedRequests.map((r) => {
                const myShift = yourShifts.find(
                  (s) => String(s.id) === String(r.selectedReturnShiftId)
                );

                return (
                  <article
                    key={r.id}
                    className={`req ${r.status.toLowerCase()}`}
                  >
                    <div className="row between">
                      <div className="from">
                        <span className="muted">From:</span>{" "}
                        <strong>{r.fromName}</strong>
                      </div>
                      <span className={`badge ${r.status.toLowerCase()}`}>
                        {r.status}
                      </span>
                    </div>

                    <div className="grid2">
                      <div>
                        <h4>Their Shift</h4>
                        <div className="line">
                          <Clock size={16} /> {r.theirShift.date}
                        </div>
                        <div className="line">
                          <Clock size={16} /> {r.theirShift.time}
                        </div>
                        <div className="line">
                          <MapPin size={16} /> {r.theirShift.location}
                        </div>
                      </div>
                      <div>
                        <h4>Your Shift (to swap)</h4>
                        <select
                          value={r.selectedReturnShiftId}
                          onChange={(e) => {
                            const value = e.target.value;
                            setReceivedRequests((prev) =>
                              prev.map((x) =>
                                x.id === r.id
                                  ? { ...x, selectedReturnShiftId: value }
                                  : x
                              )
                            );
                          }}
                        >
                          <option value="">Select one of your shifts</option>
                          {yourShifts.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.date} • {s.time} • {s.location}
                            </option>
                          ))}
                        </select>

                        <div className="line">
                          <Clock size={16} /> {myShift ? myShift.date : "—"}
                        </div>
                        <div className="line">
                          <Clock size={16} /> {myShift ? myShift.time : "—"}
                        </div>
                        <div className="line">
                          <MapPin size={16} />{" "}
                          {myShift ? myShift.location : "—"}
                        </div>
                      </div>
                    </div>

                    {r.reason ? <p className="msg">{r.reason}</p> : null}

                    {r.status === "PENDING" && (
                      <div className="row gap">
                        <button
                          className="btn approve"
                          type="button"
                          disabled={isSending}
                          onClick={() => handleApproveRequest(r.id)}
                        >
                          APPROVE
                        </button>
                        <button
                          className="btn reject"
                          type="button"
                          disabled={isSending}
                          onClick={() => handleRejectRequest(r.id)}
                        >
                          REJECT
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {status && (
        <div className={`toast ${status.startsWith("✅") ? "ok" : "err"}`}>
          {status}
        </div>
      )}
    </div>
  );
}
