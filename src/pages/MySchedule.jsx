// // // src/pages/MySchedule.jsx
// // import React, { useState } from "react";
// // import { Calendar, Clock, MapPin } from "lucide-react";
// // import CalendarComp from "react-calendar";
// // import "react-calendar/dist/Calendar.css";
// // import "../styles/MySchedule.scss";

// // function MySchedule() {
// //   const [date, setDate] = useState(new Date());

// //   // Mock data for weekly schedule
// //   const schedule = [
// //     {
// //       id: 1,
// //       day: "Monday",
// //       title: "Mathematics Tutorial",
// //       time: "9:00 AM - 12:00 PM",
// //       location: "Room 201",
// //       status: "Scheduled",
// //     },
// //     {
// //       id: 2,
// //       day: "Tuesday",
// //       title: "Lab Assistant",
// //       time: "2:00 PM - 5:00 PM",
// //       location: "Lab 3",
// //       status: "Scheduled",
// //     },
// //     {
// //       id: 3,
// //       day: "Wednesday",
// //       title: "Library Duty",
// //       time: "10:00 AM - 1:00 PM",
// //       location: "Main Library",
// //       status: "Scheduled",
// //     },
// //     {
// //       id: 4,
// //       day: "Thursday",
// //       title: "Office Hours",
// //       time: "3:00 PM - 6:00 PM",
// //       location: "Faculty Office",
// //       status: "Scheduled",
// //     },
// //     {
// //       id: 5,
// //       day: "Friday",
// //       title: "Study Group",
// //       time: "9:00 AM - 11:00 AM",
// //       location: "Room 105",
// //       status: "Scheduled",
// //     },
// //   ];

// //   const totalHours = 18;
// //   const classesThisWeek = schedule.length;
// //   const nextClass = schedule[0];

// //   return (
// //     <div className="my-schedule-page">
// //       <h1>My Schedule</h1>
// //       <p>View your upcoming shifts and class schedule</p>

// //       {/* Calendar at the top */}
// //       <div className="calendar-top">
// //         <div className="calendar-header">
// //           <Calendar size={22} color="#3b82f6" />
// //           <h3>Select Date</h3>
// //         </div>
// //         <CalendarComp onChange={setDate} value={date} />
// //         <p className="selected-date">
// //           Selected Date:{" "}
// //           <strong>{date.toDateString()}</strong>
// //         </p>
// //       </div>

// //       {/* Schedule List */}
// //       <div className="schedule-container">
// //         {schedule.map((item) => (
// //           <div key={item.id} className="schedule-item">
// //             <div className="day-badge">{item.day}</div>
// //             <div className="schedule-details">
// //               <h3>{item.title}</h3>
// //               <div className="info-row">
// //                 <Clock size={16} color="#6b7280" />
// //                 <span>{item.time}</span>
// //               </div>
// //               <div className="info-row">
// //                 <MapPin size={16} color="#6b7280" />
// //                 <span>{item.location}</span>
// //               </div>
// //             </div>
// //             <div className="status-badge">{item.status}</div>
// //           </div>
// //         ))}
// //       </div>

// //       {/* Summary Cards */}
// //       <div className="summary-cards">
// //         <div className="summary-card">
// //           <h4>Total Hours This Week</h4>
// //           <p className="value">{totalHours}h</p>
// //         </div>
// //         <div className="summary-card">
// //           <h4>Classes This Week</h4>
// //           <p className="value">{classesThisWeek}</p>
// //         </div>
// //         <div className="summary-card">
// //           <h4>Next Class</h4>
// //           <p className="value">
// //             {nextClass
// //               ? `${nextClass.day}, ${nextClass.time.split(" - ")[0]}`
// //               : "No classes scheduled"}
// //           </p>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }

// // export default MySchedule;
















// import React, { useMemo, useRef, useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import "../styles/MySchedule.scss";

// /**
//  * Example shift data. Replace with real data later.
//  * - date must be ISO (YYYY-MM-DD)
//  * - start/end in 24h "HH:MM"
//  */
// const SAMPLE_SHIFTS = [
//   { id: 1, date: "2025-10-05", start: "14:00", end: "18:00", title: "Library", location: "Library" },
//   { id: 2, date: "2025-10-10", start: "09:00", end: "12:00", title: "Front Desk", location: "Admin Foyer" },
//   { id: 3, date: "2025-10-15", start: "08:00", end: "12:00", title: "Mathematics Tutorial", location: "Room 201" },
//   { id: 4, date: "2025-10-22", start: "13:00", end: "16:00", title: "Lab Assistant", location: "Lab 3" },
//   { id: 5, date: "2025-10-28", start: "10:00", end: "12:00", title: "Help Desk", location: "IT Hub" },
// ];

// const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
// const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// const MySchedule = () => {
//   const today = new Date();
//   const [monthCursor, setMonthCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
//   const [selectedISO, setSelectedISO] = useState(toISO(today));
//   const navigate = useNavigate();

//   // 🔗 refs for list items by ISO date (YYYY-MM-DD)
//   const itemRefs = useRef({});

//   // Helpers for current month
//   const year = monthCursor.getFullYear();
//   const month = monthCursor.getMonth(); // 0..11
//   const monthStart = new Date(year, month, 1);
//   const monthEnd = new Date(year, month + 1, 0);
//   const daysInMonth = monthEnd.getDate();
//   const firstWeekday = monthStart.getDay(); // 0=Sun

//   // Build visible grid (starts on Sunday, ends on Saturday rows)
//   const gridDates = useMemo(() => {
//     const cells = [];
//     for (let i = 0; i < firstWeekday; i++) cells.push(null);          // leading blanks
//     for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d)); // month days
//     while (cells.length % 7 !== 0) cells.push(null);                  // trailing blanks
//     return cells;
//   }, [firstWeekday, daysInMonth, year, month]);

//   // Events grouped by ISO date (for dots)
//   const eventsByDay = useMemo(() => {
//     const map = new Map();
//     SAMPLE_SHIFTS.forEach((s) => {
//       if (!map.has(s.date)) map.set(s.date, []);
//       map.get(s.date).push(s);
//     });
//     return map;
//   }, []);

//   const monthName = monthCursor.toLocaleString("default", { month: "long" });
//   const monthLabel = `${monthName} ${year}`;

//   const monthShifts = useMemo(
//     () =>
//       SAMPLE_SHIFTS
//         .filter((s) => {
//           const [yy, mm] = s.date.split("-").map(Number);
//           return yy === year && mm === month + 1;
//         })
//         .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start)),
//     [year, month]
//   );

//   const goPrev = () => setMonthCursor(new Date(year, month - 1, 1));
//   const goNext = () => setMonthCursor(new Date(year, month + 1, 1));

//   // 🧭 when selected date changes, scroll list to it
//   useEffect(() => {
//     // optional: update hash for shareable deep-link
//     // window.location.hash = selectedISO;

//     const el = itemRefs.current[selectedISO];
//     if (el) {
//       el.scrollIntoView({ behavior: "smooth", block: "center" });
//     }
//   }, [selectedISO, monthShifts.length]);

//   return (
//     <div className="schedule-page">
//       {/* Top bar like the screenshot */}
//       <div className="page-head">
//         <button className="back" onClick={() => navigate(-1)} aria-label="Back">‹</button>
//         <h2>Monthly Schedule</h2>
//         <span className="ghost" /> {/* spacer to balance the back button */}
//       </div>

//       <div className="calendar-card">
//         <div className="month-row">
//           <button className="nav" onClick={goPrev} aria-label="Previous month">‹</button>
//           <div className="month-title">{monthLabel}</div>
//           <button className="nav" onClick={goNext} aria-label="Next month">›</button>
//         </div>

//         <div className="weekdays">
//           {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
//             <div key={d} className="w">{d}</div>
//           ))}
//         </div>

//         <div className="grid">
//           {gridDates.map((dateObj, i) => {
//             if (!dateObj) return <div key={`b-${i}`} className="cell blank" />;

//             const iso = toISO(dateObj);
//             const inThisMonth = dateObj.getMonth() === month;
//             const isSelected = iso === selectedISO;
//             const isToday = iso === toISO(today);
//             const hasEvents = eventsByDay.has(iso);

//             return (
//               <button
//                 key={iso}
//                 className={[
//                   "cell",
//                   inThisMonth ? "" : "muted",
//                   isSelected ? "selected" : "",
//                   isToday ? "today" : "",
//                 ].join(" ").trim()}
//                 onClick={() => setSelectedISO(iso)}         // 👈 set and effect will scroll
//                 aria-label={`Day ${dateObj.getDate()}`}
//               >
//                 <span className="num">{dateObj.getDate()}</span>
//                 {hasEvents && <span className="dot" />}
//               </button>
//             );
//           })}
//         </div>
//       </div>

//       <div className="list-card" id="month-list">
//         <h3>All Shifts This Month</h3>

//         {monthShifts.length === 0 ? (
//           <div className="empty">No shifts scheduled this month.</div>
//         ) : (
//           <ul className="shift-list">
//             {monthShifts.map((s) => (
//               <li
//                 key={s.id}
//                 id={s.date}                                        // optional deep-link anchor
//                 ref={(el) => { if (el) itemRefs.current[s.date] = el; }}  // 👈 store ref by ISO date
//                 className={s.date === selectedISO ? "is-selected" : ""}
//               >
//                 <div className="date">
//                   {new Date(s.date).toLocaleDateString(undefined, {
//                     weekday: "short", month: "short", day: "numeric"
//                   })}
//                 </div>
//                 <div className="meta">
//                   <div className="time">🕑 {to12h(s.start)} — {to12h(s.end)}</div>
//                   <div className="where">📍 {s.location}</div>
//                 </div>
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>
//     </div>
//   );
// };

// // Small 24h -> 12h helper
// function to12h(hhmm) {
//   const [h, m] = hhmm.split(":").map(Number);
//   const suffix = h >= 12 ? "PM" : "AM";
//   const h12 = ((h + 11) % 12) + 1;
//   return `${h12}:${pad(m)} ${suffix}`;
// }

// export default MySchedule;













import React, { useMemo, useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/MySchedule.scss";

/**
 * Demo data. Replace with API data later.
 */
const SAMPLE_SHIFTS = [
  { id: 1, date: "2025-10-05", start: "14:00", end: "18:00", title: "Library", location: "Library" },
  { id: 2, date: "2025-10-10", start: "09:00", end: "12:00", title: "Front Desk", location: "Admin Foyer" },
  { id: 3, date: "2025-10-15", start: "08:00", end: "12:00", title: "Mathematics Tutorial", location: "Room 201" },
  { id: 4, date: "2025-10-22", start: "13:00", end: "16:00", title: "Lab Assistant", location: "Lab 3" },
  { id: 5, date: "2025-10-28", start: "10:00", end: "12:00", title: "Help Desk", location: "IT Hub" },
];

const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function to12h(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${pad(m)} ${suffix}`;
}

const MySchedule = () => {
  const today = new Date();
  const [monthCursor, setMonthCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedISO, setSelectedISO] = useState(toISO(today));
  const navigate = useNavigate();

  // refs for list items (by ISO date)
  const itemRefs = useRef({});

  // Helpers
  const year = monthCursor.getFullYear();
  const month = monthCursor.getMonth();
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0);
  const daysInMonth = monthEnd.getDate();
  const firstWeekday = monthStart.getDay(); // 0=Sun

  // Build the calendar grid for the current month
  const gridDates = useMemo(() => {
    const cells = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null); // leading blanks
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    while (cells.length % 7 !== 0) cells.push(null); // trailing blanks
    return cells;
  }, [firstWeekday, daysInMonth, year, month]);

  // Map of events per day (for dot markers)
  const eventsByDay = useMemo(() => {
    const map = new Map();
    SAMPLE_SHIFTS.forEach((s) => {
      if (!map.has(s.date)) map.set(s.date, []);
      map.get(s.date).push(s);
    });
    return map;
  }, []);

  const monthLabel = `${monthCursor.toLocaleString("default", { month: "long" })} ${year}`;

  const monthShifts = useMemo(
    () =>
      SAMPLE_SHIFTS
        .filter((s) => {
          const [yy, mm] = s.date.split("-").map(Number);
          return yy === year && mm === month + 1;
        })
        .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start)),
    [year, month]
  );

  const goPrev = () => setMonthCursor(new Date(year, month - 1, 1));
  const goNext = () => setMonthCursor(new Date(year, month + 1, 1));

  // Scroll list to the selected date
  useEffect(() => {
    const el = itemRefs.current[selectedISO];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [selectedISO, monthShifts.length]);

  return (
    <div className="ms-container">
      <main className="ms-content">
        <div className="schedule-page">
          {/* Page header */}
          <div className="page-head">
            <button className="back" onClick={() => navigate(-1)} aria-label="Back">‹</button>
            <h2>Monthly Schedule</h2>
            <span className="ghost" />
          </div>

          {/* Calendar */}
          <div className="calendar-card">
            <div className="month-row">
              <button className="nav" onClick={goPrev} aria-label="Previous month">‹</button>
              <div className="month-title">{monthLabel}</div>
              <button className="nav" onClick={goNext} aria-label="Next month">›</button>
            </div>

            <div className="weekdays">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="w">{d}</div>
              ))}
            </div>

            <div className="grid">
              {gridDates.map((dateObj, i) => {
                if (!dateObj) return <div key={`b-${i}`} className="cell blank" />;
                const iso = toISO(dateObj);
                const inThisMonth = dateObj.getMonth() === month;
                const isSelected = iso === selectedISO;
                const isToday = iso === toISO(today);
                const hasEvents = eventsByDay.has(iso);

                return (
                  <button
                    key={iso}
                    className={[
                      "cell",
                      inThisMonth ? "" : "muted",
                      isSelected ? "selected" : "",
                      isToday ? "today" : "",
                    ].join(" ").trim()}
                    onClick={() => setSelectedISO(iso)}
                    aria-label={`Day ${dateObj.getDate()}`}
                  >
                    <span className="num">{dateObj.getDate()}</span>
                    {hasEvents && <span className="dot" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* List */}
          <div className="list-card" id="month-list">
            <h3>All Shifts This Month</h3>

            {monthShifts.length === 0 ? (
              <div className="empty">No shifts scheduled this month.</div>
            ) : (
              <ul className="shift-list">
                {monthShifts.map((s) => (
                  <li
                    key={s.id}
                    id={s.date}
                    ref={(el) => { if (el) itemRefs.current[s.date] = el; }}
                    className={s.date === selectedISO ? "is-selected" : ""}
                  >
                    <div className="date">
                      {new Date(s.date).toLocaleDateString(undefined, {
                        weekday: "short", month: "short", day: "numeric"
                      })}
                    </div>
                    <div className="meta">
                      <div className="time">🕑 {to12h(s.start)} — {to12h(s.end)}</div>
                      <div className="where">📍 {s.location}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default MySchedule;








