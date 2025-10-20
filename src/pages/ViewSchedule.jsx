
import React, { useMemo, useRef, useEffect, useState } from "react";
import "../styles/ViewSchedule.scss";

/** ▼▼ Replace with real API data when ready */
const SAMPLE_SHIFTS = [
  { id: 1,  date: "2025-10-06", start: "09:00", end: "12:00",  person: "Mike Johnson", role: "Front Desk" },
  { id: 2,  date: "2025-10-06", start: "14:00", end: "17:00",  person: "John Doe", role: "Circulation" },
  { id: 3,  date: "2025-10-07", start: "08:30", end: "12:30",  person: "Tom Brown", role: "Opening Shift" },
  { id: 4,  date: "2025-10-10", start: "09:00", end: "12:00",  person: "John Doe", role: "Stacks" },
  { id: 5,  date: "2025-10-10", start: "13:00", end: "17:00",  person: "Mike Johnson", role: "Afternoon Shift" },
  { id: 6,  date: "2025-10-15", start: "08:00", end: "12:00",  person: "Emily Davis", role: "Tutorials" },
  { id: 10,  date: "2025-10-16", start: "08:00", end: "12:00",  person: "Miponi Mahlatsi", role: "Opening Shift" },
 { id: 10,  date: "2025-10-17", start: "08:00", end: "12:00",  person: "Samukelo Khumalo", role: "Opening Shift" },
  { id: 11,  date: "2025-10-17", start: "12:00", end: "16:00",  person: "Nokwanda Hlatshwayo", role: "Afternoon Shift" },
{ id: 12,  date: "2025-10-17", start: "16:00", end: "22:00",  person: "Nomcebo Kubheka", role: "Closing Shift" },
  { id: 7,  date: "2025-10-18", start: "09:00", end: "13:00",  person: "Miponi Mahlatsi", role: "Help Desk" },
   { id: 10,  date: "2025-10-20", start: "08:00", end: "12:00",  person: "Lindo Zulu", role: "Opening Shift" },
    { id: 10,  date: "2025-10-20", start: "12:00", end: "16:00",  person: "Samukelo Khumalo", role: "Afternoon Shift" },
 { id: 10,  date: "2025-10-20", start: "12:00", end: "22:00",  person: "Nokwanda Hlatshwayo", role: "Closing Shift" },


  { id: 8,  date: "2025-10-22", start: "12:30", end: "16:30",  person: "Diana Smith", role: "Midday Support" },
  { id: 9,  date: "2025-10-28", start: "16:30", end: "20:30",  person: "Eve Brown", role: "Closing Shift" },
];
/** ▲▲ dummy data */

const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toTime12 = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  const ap = h >= 12 ? "PM" : "AM";
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${pad(m)} ${ap}`;
};

export default function AdminMonthlySchedule() {
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const monthName = cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" });

  // Build a list of all dates in the current month
  const days = useMemo(() => {
    const start = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const end = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
    const list = [];
    for (let d = 1; d <= end.getDate(); d++) {
      list.push(new Date(cursor.getFullYear(), cursor.getMonth(), d));
    }
    return list;
  }, [cursor]);

  // Group shifts by date within this month (Sun..Sat, up to Saturday)
  const shiftsByDay = useMemo(() => {
    const m = new Map();
    for (const d of days) {
      m.set(toISO(d), []);
    }
    for (const s of SAMPLE_SHIFTS) {
      const date = new Date(s.date);
      if (date.getMonth() === cursor.getMonth() && date.getFullYear() === cursor.getFullYear()) {
        const iso = toISO(date);
        if (!m.has(iso)) m.set(iso, []);
        m.get(iso).push(s);
      }
    }
    // sort by time in each day
    for (const [k, arr] of m.entries()) {
      arr.sort((a, b) => a.start.localeCompare(b.start));
    }
    return m;
  }, [days, cursor]);

  // Scroll to today (if visible in this month)
  const todayRef = useRef(null);
  useEffect(() => {
    const isSameMonth = cursor.getMonth() === today.getMonth() && cursor.getFullYear() === today.getFullYear();
    if (isSameMonth && todayRef.current) {
      todayRef.current.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  }, [cursor]);

  const goPrev = () => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1));
  const goNext = () => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1));

  return (
    <section className="admin-monthly">
      <header className="page-head">
        <div>
          <h1>Monthly Timetable</h1>
          <p className="muted">Complete monthly view for all student assistants</p>
        </div>

        <button className="action" onClick={() => (window.location.href = "/admin/manage-schedules")}>
          <span className="i">⚙️</span> Manage Schedules
        </button>
      </header>

      <div className="month-nav card">
        <button className="nav" onClick={goPrev} aria-label="Previous month">‹</button>
        <div className="title">{monthName}</div>
        <button className="nav" onClick={goNext} aria-label="Next month">›</button>
      </div>

      <div className="days-wrap">
        {days.map((d) => {
          const iso = toISO(d);
          const items = shiftsByDay.get(iso) ?? [];
          const isToday =
            d.getDate() === today.getDate() &&
            d.getMonth() === today.getMonth() &&
            d.getFullYear() === today.getFullYear();

          const weekday = d.toLocaleDateString(undefined, { weekday: "long" });
          const nice = d.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });

          return (
            <section key={iso} ref={isToday ? todayRef : undefined} className="day card">
              <div className="day-head">
                <div className="pill">{weekday}</div>
                <h3 className="date">{nice}</h3>
                {isToday && <span className="today">Today</span>}
              </div>

              {items.length === 0 ? (
                <div className="empty">No shifts.</div>
              ) : (
                <ul className="shift-list">
                  {items.map((s) => (
                    <li key={s.id} className="shift">
                      <div className="time">
                        {toTime12(s.start)} — {toTime12(s.end)}
                      </div>
                      <div className="meta">
                        <div className="name">{s.person}</div>
                        <div className="role">{s.role}</div>
                      </div>
                      <span className="status">Scheduled</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}
