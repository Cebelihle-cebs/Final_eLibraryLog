// src/pages/MySchedule.jsx
import React, { useMemo, useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/MySchedule.scss";

// We’ll use the student-assistant endpoint that already exists
const API_BASE_URL = "http://localhost:3100/api/v1/student-assistants";

// Map backend loc_id values to human-readable names
const LOCATION_LABELS = {
  1: "iCenter",
  2: "Library",
  3: "Computer Lab",
  4: "Lecture Hall",
  // add more as needed to match your DB
};

// ===== Helper functions =====
const pad = (n) => (n < 10 ? `0${n}` : `${n}`);

const toISO = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function formatTimeFromUTC(utcString) {
  if (!utcString) return "";
  const date = new Date(utcString);
  if (isNaN(date)) return "";
  const hours = date.getHours();
  const minutes = pad(date.getMinutes());
  const suffix = hours >= 12 ? "PM" : "AM";
  const h12 = ((hours + 11) % 12) + 1;
  return `${h12}:${minutes} ${suffix}`;
}

// ===== Auth helpers =====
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

const MySchedule = () => {
  const today = new Date();
  const [monthCursor, setMonthCursor] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedISO, setSelectedISO] = useState(toISO(today));
  const [shifts, setShifts] = useState([]); // normalised shifts for this month
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const navigate = useNavigate();
  const itemRefs = useRef({});

  const year = monthCursor.getFullYear();
  const month = monthCursor.getMonth();
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0);
  const daysInMonth = monthEnd.getDate();
  const firstWeekday = monthStart.getDay();

  // ===== Calendar grid =====
  const gridDates = useMemo(() => {
    const cells = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++)
      cells.push(new Date(year, month, d));
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [firstWeekday, daysInMonth, year, month]);

  // ===== Group shifts by day =====
  const eventsByDay = useMemo(() => {
    const map = new Map();
    shifts.forEach((s) => {
      if (!map.has(s.date)) map.set(s.date, []);
      map.get(s.date).push(s);
    });
    return map;
  }, [shifts]);

  const monthLabel = `${monthCursor.toLocaleString("default", {
    month: "long",
  })} ${year}`;

  const monthShifts = useMemo(
    () =>
      shifts
        .slice()
        .sort(
          (a, b) =>
            a.date.localeCompare(b.date) ||
            (a.start || "").localeCompare(b.start || "")
        ),
    [shifts]
  );

  const goPrev = () =>
    setMonthCursor(new Date(year, month - 1, 1));
  const goNext = () =>
    setMonthCursor(new Date(year, month + 1, 1));

  // ===== Normalize backend shift data =====
  // allShifts is the raw array from /student-assistants/myShifts
  const normalizeSchedule = (allShifts, y, m) => {
    if (!Array.isArray(allShifts)) return [];

    return allShifts
      .filter((s) => {
        const d = new Date(s.shift_date);
        if (isNaN(d)) return false;
        return d.getFullYear() === y && d.getMonth() + 1 === m;
      })
      .map((s, idx) => {
        const shiftDate = new Date(s.shift_date);
        const dateStr = shiftDate.toISOString().slice(0, 10);

        const start = formatTimeFromUTC(s.start_time);
        const end = formatTimeFromUTC(s.end_time);

        const locId =
          s.schedule?.loc_id ??
          s.schedule?.location_id ??
          s.loc_id ??
          s.location_id ??
          null;

        const locationName =
          s.schedule?.location?.name ||
          LOCATION_LABELS[locId] ||
          (locId ? `Location #${locId}` : "Unknown");

        return {
          id: s.shift_id || idx + 1,
          date: dateStr,
          start,
          end,
          location: locationName,
        };
      });
  };

  // ===== Fetch schedule for current month =====
  const fetchScheduleForMonth = async (mDate) => {
    try {
      setLoading(true);
      setStatus("");

      const res = await fetch(`${API_BASE_URL}/myShifts`, {
        method: "GET",
        headers: getAuthHeaders(),
        credentials: "include",
      });

      if (!res.ok) {
        setStatus("❌ Failed to load schedule.");
        setShifts([]);
        return;
      }

      const data = await res.json();
      const allShifts = Array.isArray(data.data) ? data.data : [];

      const y = mDate.getFullYear();
      const m = mDate.getMonth() + 1;

      const normalized = normalizeSchedule(allShifts, y, m);
      setShifts(normalized);

      if (normalized.length === 0) {
        setStatus("⚠️ No shifts scheduled this month.");
      }
    } catch (err) {
      console.error("Error loading schedule:", err);
      setStatus(`❌ ${err.message}`);
      setShifts([]);
    } finally {
      setLoading(false);
    }
  };

  // Load when month changes
  useEffect(() => {
    fetchScheduleForMonth(monthCursor);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthCursor]);

  // Scroll the selected day into view in the list
  useEffect(() => {
    const el = itemRefs.current[selectedISO];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [selectedISO, monthShifts.length]);

  const goToWeeklyReport = () => navigate("/weekly-schedule");

  return (
    <div className="ms-container">
      <main className="ms-content">
        <div className="schedule-page">
          {/* Page header */}
          <div className="page-head">
            <button
              className="back"
              onClick={() => navigate(-1)}
              aria-label="Back"
            >
              ‹
            </button>
            <h2>My Schedule</h2>
            <span className="ghost" />
          </div>

          {/* Status banner */}
          {status && (
            <p
              className={`schedule-status ${
                status.startsWith("❌") ? "error" : "info"
              }`}
            >
              {status}
            </p>
          )}

          {/* Calendar card */}
          <div className="calendar-card">
            <div className="month-row">
              <button className="nav" onClick={goPrev} aria-label="Previous month">
                ‹
              </button>
              <div className="month-title">{monthLabel}</div>
              <button className="nav" onClick={goNext} aria-label="Next month">
                ›
              </button>
            </div>

            <div className="weekdays">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="w">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid">
              {gridDates.map((dateObj, i) => {
                if (!dateObj)
                  return <div key={`b-${i}`} className="cell blank" />;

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
                    ]
                      .join(" ")
                      .trim()}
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

          {/* List card */}
          <div className="list-card" id="month-list">
            <h3>All Shifts This Month</h3>

            {loading ? (
              <div className="empty">Loading schedule...</div>
            ) : monthShifts.length === 0 ? (
              <div className="empty">No shifts scheduled this month.</div>
            ) : (
              <ul className="shift-list">
                {monthShifts.map((s) => (
                  <li
                    key={s.id}
                    id={s.date}
                    ref={(el) => {
                      if (el) itemRefs.current[s.date] = el;
                    }}
                    className={s.date === selectedISO ? "is-selected" : ""}
                  >
                    <div className="date">
                      {new Date(s.date).toLocaleDateString(undefined, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                    <div className="meta">
                      <div className="time">
                        🕑{" "}
                        {s.start && s.end
                          ? `${s.start} — ${s.end}`
                          : "Time TBA"}
                      </div>
                      <div className="where">📍 {s.location}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Weekly Schedule Button */}
          {/* <div className="weekly-schedule-container">
            <button
              onClick={goToWeeklyReport}
              type="button"
              aria-label="Go to Weekly Schedule"
            >
              Weekly Schedule
            </button>
          </div> */}
        </div>
      </main>
    </div>
  );
};

export default MySchedule;
