// src/pages/GenerateReport.jsx
import React, { useEffect, useMemo, useState } from "react";
import "../styles/GenerateReport.scss";
import { Calendar, Clock, CheckCircle, Users } from "lucide-react";

/* ==========================
   API + AUTH HELPERS
   ========================== */
const API_BASE_URL = "http://localhost:3100/api/v1";
const SA_API_BASE = `${API_BASE_URL}/student-assistants`;
const SHIFT_API_BASE = `${API_BASE_URL}/shifts`;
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

const normalizeCampus = (c) => (c || "").toString().trim().toUpperCase();

/* date helpers */
const toDateOnly = (value) => {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  d.setHours(0, 0, 0, 0);
  return d;
};

const isWithinRange = (dateStr, start, end) => {
  const d = toDateOnly(dateStr);
  if (!d) return false;
  if (start && d < start) return false;
  if (end && d > end) return false;
  return true;
};

// hours between start/end timestamps
const diffHours = (startUTC, endUTC) => {
  if (!startUTC || !endUTC) return 0;
  const s = new Date(startUTC);
  const e = new Date(endUTC);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
  const ms = e.getTime() - s.getTime();
  if (ms <= 0) return 0;
  return ms / (1000 * 60 * 60);
};

// generate list of {year, month} between two dates (inclusive)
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

function GenerateReport() {
  /* ==========================
     STATE
     ========================== */

  // default to current month
  const todayStr = new Date().toISOString().slice(0, 10);
  const firstOfMonthStr = `${todayStr.slice(0, 8)}01`;

  const [startDate, setStartDate] = useState(firstOfMonthStr);
  const [endDate, setEndDate] = useState(todayStr);

  const [campus, setCampus] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // per-student rows
  const [performanceData, setPerformanceData] = useState([]);
  // summary stats
  const [totalHours, setTotalHours] = useState(0);
  const [totalShifts, setTotalShifts] = useState(0);
  const [totalAssistants, setTotalAssistants] = useState(0);

  /* ==========================
     LOAD ADMIN CAMPUS
     ========================== */
  useEffect(() => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      const rawCampus =
        storedUser.campus ||
        storedUser.adminCampus ||
        storedUser.campusName ||
        localStorage.getItem("campus") ||
        "";
      const norm = normalizeCampus(rawCampus);
      setCampus(norm);
      console.log("[GenerateReport] admin campus:", norm);
    } catch (err) {
      console.error("[GenerateReport] failed to read campus", err);
      setCampus("");
    }
  }, []);

  /* ==========================
     CORE LOADER
     ========================== */

  useEffect(() => {
    const loadReport = async () => {
      setLoading(true);
      setError("");
      setPerformanceData([]);
      setTotalHours(0);
      setTotalShifts(0);
      setTotalAssistants(0);

      const headers = getAuthHeaders();
      const start = toDateOnly(startDate);
      const end = toDateOnly(endDate);

      try {
        /* Get ALL student assistants, filter by campus */
        const saRes = await fetch(
          `${SA_API_BASE}/displayAllStudentAssistants`,
          {
            method: "GET",
            headers,
            credentials: "include",
          }
        );

        if (!saRes.ok) {
          throw new Error("Failed to load student assistants");
        }

        const saBody = await saRes.json();
        const allAssistants = Array.isArray(saBody)
          ? saBody
          : saBody.data || [];

        const campusAssistants = allAssistants.filter((sa) => {
          const c = normalizeCampus(
            sa.campus || sa.Campus || sa.campus_name || sa.campusName
          );
          if (!campus) return true;
          if (!c) return false;
          if (c === campus) return true;
          if (c.includes(campus) || campus.includes(c)) return true;
          return false;
        });

        setTotalAssistants(campusAssistants.length);

        if (!campusAssistants.length) {
          setPerformanceData([]);
          return;
        }

        /* Build a Set of assistant IDs in THIS campus */
        const assistantIdFromSA = (sa) =>
          sa.stud_Assistance_id ||
          sa.studentAssistantId ||
          sa.assistant_id ||
          sa.id;

        const campusAssistantIds = new Set(
          campusAssistants
            .map((sa) => assistantIdFromSA(sa))
            .filter(Boolean)
        );

        /*  Preload all shift-exchanges ONCE */
        let allExchanges = [];
        try {
          const exRes = await fetch(`${EXCHANGE_API_BASE}/all`, {
            method: "GET",
            headers,
            credentials: "include",
          });
          if (exRes.ok) {
            const exBody = await exRes.json();
            allExchanges = exBody.data || [];
          }
        } catch (err) {
          console.warn("[GenerateReport] shift exchanges fetch failed", err);
        }

        /* helper to pull a student-assistant id */
        const assistantIdForRecord = (rec) =>
          rec?.stud_Assistance_id ||
          rec?.studentAssistantId ||
          rec?.assistant_id ||
          rec?.student_id ||
          rec?.sa_id ||
          rec?.id ||
          null;

        /* per-student shift exchange counts */
        const exchangesByStudent = {};
        allExchanges.forEach((ex) => {
          const created =
            ex.created_Date || ex.createdAt || ex.date || ex.timestamp;
          if (!isWithinRange(created, start, end)) return;

          const requesterId =
            assistantIdForRecord(ex.requester) || ex.requester_id;
          const accepterId =
            assistantIdForRecord(ex.accepter) || ex.accepter_id;

          if (requesterId && campusAssistantIds.has(requesterId)) {
            exchangesByStudent[requesterId] =
              (exchangesByStudent[requesterId] || 0) + 1;
          }
          if (accepterId && campusAssistantIds.has(accepterId)) {
            exchangesByStudent[accepterId] =
              (exchangesByStudent[accepterId] || 0) + 1;
          }
        });

        /* For each assistant, fetch shifts and compute hours + shift counts */
        const ymSpan = yearMonthSpan(start, end);

        const rows = [];
        let grandHours = 0;
        let grandShifts = 0;

        for (const sa of campusAssistants) {
          const studId = assistantIdFromSA(sa);
          if (!studId) continue;

          let totalHrs = 0;
          let shiftCount = 0;

          for (const { year, month } of ymSpan) {
            try {
              const r = await fetch(
                `${SHIFT_API_BASE}/student/${studId}?year=${year}&month=${month}`,
                {
                  method: "GET",
                  headers,
                  credentials: "include",
                }
              );

              if (!r.ok) continue;

              const body = await r.json();
              const shifts = body.shifts || body.data || [];
              shifts.forEach((s) => {
                if (!isWithinRange(s.shift_date, start, end)) return;
                const hrs = diffHours(s.start_time, s.end_time);
                totalHrs += hrs;
                shiftCount += 1;
              });
            } catch (err) {
              console.warn(
                "[GenerateReport] error loading shifts for",
                studId,
                err
              );
            }
          }

          const exCount = exchangesByStudent[studId] || 0;

          grandHours += totalHrs;
          grandShifts += shiftCount;

          const fullName =
            sa.name ||
            sa.fullName ||
            `${sa.first_name || sa.firstName || ""} ${
              sa.last_name || sa.lastName || ""
            }`.trim() ||
            "Unknown";

          const avgHoursPerShift =
            shiftCount > 0 ? totalHrs / shiftCount : 0;

          rows.push({
            studentId: studId,
            name: fullName,
            hours: totalHrs,
            shifts: shiftCount,
            exchanges: exCount,
            avg: avgHoursPerShift,
          });
        }

        rows.sort((a, b) => b.hours - a.hours);

        setPerformanceData(rows);
        setTotalHours(grandHours);
        setTotalShifts(grandShifts);
      } catch (err) {
        console.error("[GenerateReport] load error:", err);
        setError(err.message || "Failed to load report data.");
      } finally {
        setLoading(false);
      }
    };

    if (startDate && endDate) {
      loadReport();
    }
  }, [startDate, endDate, campus]);

  /* ==========================
     SUMMARY CARDS CONFIG
     ========================== */

  const summaryStats = useMemo(
    () => [
      {
        label: "Total Hours",
        value: totalHours.toFixed(1),
        description: "Across all assistants",
        icon: <Clock size={18} color="blue" />,
      },
      {
        label: "Total Shifts",
        value: totalShifts,
        description: "Completed in selected range",
        icon: <CheckCircle size={18} color="blue" />,
      },
      {
        label: "Total Assistants",
        value: totalAssistants,
        description: "Active assistants in this campus",
        icon: <Users size={18} color="blue" />,
      },
    ],
    [totalHours, totalShifts, totalAssistants]
  );

  /* ==========================
     CSV EXPORT
     ========================== */

  const generateCSV = () => {
    let csv =
      "Student Name,Total Hours,Number of Shifts,Shift Exchanges,Avg Hours/Shift\n";
    performanceData.forEach((entry) => {
      csv += `${entry.name},${entry.hours.toFixed(
        2
      )},${entry.shifts},${entry.exchanges},${entry.avg.toFixed(2)}\n`;
    });
    return csv;
  };

  const handleDownload = () => {
    const csvData = generateCSV();
    const blob = new Blob([csvData], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    const start = startDate || "Start";
    const end = endDate || "End";
    a.href = url;
    a.download = `Report_${start}_to_${end}_${campus || "ALL"}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  /* ==========================
     RENDER
     ========================== */

  return (
    <div className="monthly-report-page">
      {/* Header */}
      <div className="report-header">
        <div>
          <h1>Generate Report</h1>
          <p className="campus-label">
            Campus: <strong>{campus || "All Campuses"}</strong>
          </p>
        </div>
      </div>

      {/* Date Range Inputs */}
      <div className="date-range top">
        <div className="date-input">
          <label>
            <Calendar size={16} /> Start Date:
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="date-input">
          <label>
            <Calendar size={16} /> End Date:
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            min={startDate}
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="summary-cards">
        {summaryStats.map((stat, index) => (
          <div className="stat-card" key={index}>
            <div className="label">
              {stat.label} {stat.icon}
            </div>
            <div className="value">{stat.value}</div>
            <div className="description">{stat.description}</div>
          </div>
        ))}
      </div>

      {/* Performance Section */}
      <div className="performance-section">
        <h2>Individual Performance</h2>
        <p>Detailed breakdown by student assistant</p>

        {loading ? (
          <div className="loading-box">
            <div className="spinner" />
            <p>Loading report data…</p>
          </div>
        ) : error ? (
          <p className="error-text">{error}</p>
        ) : performanceData.length === 0 ? (
          <p className="empty-msg">
            No data found for the selected date range and campus.
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Total Hours</th>
                <th>Number of Shifts</th>
                <th>Shift Exchanges</th>
                <th>Avg Hours/Shift</th>
              </tr>
            </thead>
            <tbody>
              {performanceData.map((entry) => (
                <tr key={entry.studentId}>
                  <td>
                    <strong>{entry.name}</strong>
                  </td>
                  <td>{entry.hours.toFixed(2)} h</td>
                  <td>{entry.shifts}</td>
                  <td>{entry.exchanges}</td>
                  <td>{entry.avg.toFixed(2)} h</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Download Button */}
        <div className="download-section">
          <button
            className="download-btn"
            onClick={handleDownload}
            disabled={!performanceData.length}
          >
            ⬇ Download Report
          </button>
        </div>
      </div>
    </div>
  );
}

export default GenerateReport;
