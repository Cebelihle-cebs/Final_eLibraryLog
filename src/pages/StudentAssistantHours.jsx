// src/pages/StudentAssistantHours.jsx
import React, { useState, useEffect } from "react";
import "../styles/StudentAssistantHours.scss";

/* ===========================
   API + AUTH HELPERS
   =========================== */
const API_BASE_URL = "http://localhost:3100/api/v1";
const ATTENDANCE_API_BASE = `${API_BASE_URL}/attendances`;
const SA_API_BASE = `${API_BASE_URL}/student-assistants`;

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

/* Month label helper */
const formatMonth = (monthStr) => {
  const [year, month] = monthStr.split("-");
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return `${monthNames[parseInt(month, 10) - 1]} ${year}`;
};

function StudentAssistantHours() {
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().substring(0, 7) // "YYYY-MM"
  );
  const [hoursData, setHoursData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [campus, setCampus] = useState("");

  /* ===========================
     LOAD ADMIN CAMPUS
     =========================== */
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
      console.log("[StudentAssistantHours] admin campus:", norm);
    } catch (e) {
      console.error("[StudentAssistantHours] failed to read campus", e);
      setCampus("");
    }
  }, []);

  /* ===========================
     LOAD HOURS FROM ATTENDANCE
     =========================== */
  useEffect(() => {
    const loadHours = async () => {
      try {
        setLoading(true);
        setStatus("");
        setHoursData([]);

        const headers = getAuthHeaders();

        /* 1) Load ALL student assistants and filter by admin campus */
        const saRes = await fetch(
          `${SA_API_BASE}/displayAllStudentAssistants`,
          {
            method: "GET",
            headers,
            credentials: "include",
          }
        );

        if (!saRes.ok) {
          throw new Error("Failed to load student assistants.");
        }

        const saBody = await saRes.json();
        const allAssistants = Array.isArray(saBody) ? saBody : saBody.data || [];

        const campusAssistants = allAssistants.filter((sa) => {
          const c = normalizeCampus(
            sa.campus || sa.Campus || sa.campus_name || sa.campusName
          );
          if (!campus) return true; // safety: if campus not set, show all
          if (!c) return false;
          if (c === campus) return true;
          if (c.includes(campus) || campus.includes(c)) return true;
          return false;
        });

        const campusAssistantIds = new Set(
          campusAssistants
            .map(
              (sa) =>
                sa.stud_Assistance_id ||
                sa.studentAssistantId ||
                sa.assistant_id ||
                sa.id
            )
            .filter(Boolean)
        );

        console.log(
          "[StudentAssistantHours] campus assistants count:",
          campusAssistants.length
        );
        console.log(
          "[StudentAssistantHours] campus assistant IDs:",
          Array.from(campusAssistantIds)
        );

        if (campus && campusAssistantIds.size === 0) {
          setStatus("No student assistants found for this campus.");
          setHoursData([]);
          setLoading(false);
          return;
        }

        /* 2) Load all attendance (admin-scoped) */
        console.log(
          "[StudentAssistantHours] fetching attendance from:",
          ATTENDANCE_API_BASE
        );

        const res = await fetch(ATTENDANCE_API_BASE, {
          method: "GET",
          headers,
          credentials: "include",
        });

        if (!res.ok) {
          console.error(
            "[StudentAssistantHours] attendance fetch failed, status:",
            res.status
          );
          throw new Error("Failed to load attendance records for this admin.");
        }

        const body = await res.json();
        const allAttendance = body.data || body.attendances || [];

        console.log(
          "[StudentAssistantHours] attendance records:",
          allAttendance.length
        );

        if (!Array.isArray(allAttendance) || allAttendance.length === 0) {
          setStatus("No attendance records found.");
          setHoursData([]);
          return;
        }

        /* 3) Filter by month & campus IDs, aggregate hours_worked */
        const [yearStr, monthStr] = selectedMonth.split("-");
        const year = parseInt(yearStr, 10);
        const month = parseInt(monthStr, 10); // 1–12

        const perAssistant = new Map();

        allAttendance.forEach((att) => {
          const sa = att.studentAssistant || {};

          const studId =
            att.studAssi_id ||
            sa.stud_Assistance_id ||
            sa.studentAssistantId ||
            sa.id;

          if (!studId) return;

          // IMPORTANT: only include attendance if assistant is in this campus set
          if (campus && campusAssistantIds.size > 0) {
            if (!campusAssistantIds.has(studId)) return;
          }

          const dateStr =
            att.work_date ||
            att.workDate ||
            att.check_in_time ||
            att.checkInTime ||
            att.createdAt;
          if (!dateStr) return;

          const d = new Date(dateStr);
          if (Number.isNaN(d.getTime())) return;

          const aYear = d.getFullYear();
          const aMonth = d.getMonth() + 1;
          if (aYear !== year || aMonth !== month) return;

          const hrs = Number(att.hours_worked || att.hoursWorked || 0);
          if (!hrs || hrs <= 0) return;

          const name =
            sa.name ||
            sa.fullName ||
            `${sa.first_name || sa.firstName || ""} ${
              sa.last_name || sa.lastName || ""
            }`.trim() ||
            `Student #${studId}`;

          if (!perAssistant.has(studId)) {
            perAssistant.set(studId, { id: studId, name, hours: 0 });
          }
          perAssistant.get(studId).hours += hrs;
        });

        const list = Array.from(perAssistant.values())
          .map((item) => ({
            ...item,
            hours: Math.round(item.hours * 10) / 10,
          }))
          .sort((a, b) => b.hours - a.hours);

        setHoursData(list);

        if (list.length === 0) {
          setStatus("No data for this month.");
        }
      } catch (err) {
        console.error("Error loading student assistant hours (attendance):", err);
        setStatus(`❌ ${err.message || "Failed to load attendance records."}`);
        setHoursData([]);
      } finally {
        setLoading(false);
      }
    };

    loadHours();
  }, [selectedMonth, campus]);

  const handleMonthChange = (e) => {
    setSelectedMonth(e.target.value);
  };

  /* ===========================
     RENDER
     =========================== */

  if (loading) {
    return (
      <div className="student-assistant-hours-page">
        <div className="page-header">
          <h1>Student Assistant Hours</h1>
        </div>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading student assistant hours…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="student-assistant-hours-page">
      {/* Header */}
      <div className="page-header">
        <h1>Student Assistant Hours</h1>

        {/* Month Selector */}
        <div className="month-selector">
          <label htmlFor="month-select">Select Month:</label>
          <select
            id="month-select"
            value={selectedMonth}
            onChange={handleMonthChange}
          >
            {[...Array(12)].map((_, i) => {
              const date = new Date();
              date.setMonth(date.getMonth() - i);
              const monthStr = date.toISOString().substring(0, 7);
              return (
                <option key={monthStr} value={monthStr}>
                  {formatMonth(monthStr)}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Status / error */}
      {status && (
        <p
          className={
            status.startsWith("❌") ? "hours-status error" : "hours-status info"
          }
        >
          {status}
        </p>
      )}

      {/* Main Content */}
      <div className="hours-container">
        <div className="hours-header">
          <div className="header-item">ASSISTANT</div>
          <div className="header-item">HOURS WORKED</div>
        </div>

        <div className="hours-list">
          {hoursData.length === 0 ? (
            <div className="hours-empty">No data for this month.</div>
          ) : (
            hoursData.map((assistant) => (
              <div key={assistant.id} className="hours-item">
                <div className="assistant-info">
                  <div className="avatar-empty" />
                  <span className="assistant-name">{assistant.name}</span>
                </div>
                <div className="hours-value">{assistant.hours} hrs</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default StudentAssistantHours;
