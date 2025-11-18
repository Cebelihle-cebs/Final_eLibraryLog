// src/pages/ReportInOut.jsx
import React, { useState, useEffect } from "react";
import { CheckCircle, XCircle, Clock } from "lucide-react";
import "../styles/ReportInOut.scss";

const API_BASE_URL = "http://localhost:3100/api/v1/attendances";

// === Auth helpers ===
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

// === Geolocation helper ===
const getCurrentPosition = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      return reject(
        new Error("Geolocation is not supported by this browser.")
      );
    }

    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        }),
      () =>
        reject(
          new Error(
            "Location permission denied or unavailable. Please enable location services."
          )
        ),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  });

function ReportInOut() {
  const [isWorking, setIsWorking] = useState(false);
  const [lastReportIn, setLastReportIn] = useState(null);
  const [lastReportOut, setLastReportOut] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const [activeShift, setActiveShift] = useState(null); // {shift_id,start_time,end_time,shift_date,location_name}
  const [locationId, setLocationId] = useState(null);
  const [noShiftMessage, setNoShiftMessage] = useState("");

  // Optional: local admin notification
  const notifyAdmin = (message) => {
    const adminNotifications =
      JSON.parse(localStorage.getItem("adminNotifications")) || [];
    const newAdminNotification = {
      id: Date.now(),
      message,
      timestamp: new Date().toLocaleString(),
      read: false,
    };
    localStorage.setItem(
      "adminNotifications",
      JSON.stringify([newAdminNotification, ...adminNotifications])
    );
  };

  const formatTime = (value) => {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // ==========================
  // Load today's clock status
  // ==========================
  const loadClockStatus = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/clock-status`, {
        method: "GET",
        headers: getAuthHeaders(),
        credentials: "include",
      });

      if (!res.ok) {
        let msg = "Failed to load clock status.";
        try {
          const err = await res.json();
          if (err?.message) msg = err.message;
        } catch {}
        throw new Error(msg);
      }

      const data = await res.json();
      const info = data.data || data.status || data;

      setIsWorking(Boolean(info.is_clocked_in));
      setLocationId(info.location_id || null);

      if (info.active_attendance?.check_in_time) {
        setLastReportIn(formatTime(info.active_attendance.check_in_time));
      }
      if (info.active_attendance?.check_out_time) {
        setLastReportOut(formatTime(info.active_attendance.check_out_time));
      }

      setStatus(
        data.message ||
          (info.has_shifts_today
            ? `Found ${info.shifts_count} shift(s) for today`
            : "No shifts scheduled for today.")
      );

      return info;
    } catch (error) {
      console.error("Error loading clock status:", error);
      setStatus(`❌ ${error.message}`);
      return null;
    }
  };

  // ==========================
  // Load today's shift list
  // ==========================
  const loadTodayShifts = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/today-shifts`, {
        method: "GET",
        headers: getAuthHeaders(),
        credentials: "include",
      });

      if (!res.ok) {
        // 404 / no shifts / etc. – treat as "no shifts"
        setActiveShift(null);
        setNoShiftMessage(
          "No active shift found. Please clock in from your schedule view."
        );
        return [];
      }

      const data = await res.json();
      const wrapper = data.data || {};
      const shifts = wrapper.shifts || [];

      if (!Array.isArray(shifts) || shifts.length === 0) {
        setActiveShift(null);
        setNoShiftMessage(
          "No active shift found. Please clock in from your schedule view."
        );
        return [];
      }

      // Normalise shifts
      const normalized = shifts.map((s) => ({
        shift_id: s.shift_id || s.id,
        start_time: s.start_time || s.startTime,
        end_time: s.end_time || s.endTime,
        shift_date: s.shift_date || s.shiftDate,
        location_name: s.location || s.location_name || "Unknown",
      }));

      // Choose default shift (first one for today)
      setActiveShift(normalized[0]);
      setNoShiftMessage(""); // we have at least one shift

      return normalized;
    } catch (error) {
      console.error("Error loading today's shifts:", error);
      setActiveShift(null);
      setNoShiftMessage(
        "No active shift found. Please clock in from your schedule view."
      );
      return [];
    }
  };

  // Load status + shifts once on mount
  useEffect(() => {
    (async () => {
      setLoading(true);
      await loadClockStatus();
      await loadTodayShifts();
      setLoading(false);
    })();
  }, []);

  // ==========================
  // Clock IN
  // ==========================
  const handleReportIn = async () => {
    setStatus("");

    try {
      setLoading(true);

      if (!activeShift || !activeShift.shift_id) {
        setStatus(
          "❌ No active shift found for today. Please use your schedule view."
        );
        return;
      }

      let locId = locationId;

      if (!locId) {
        const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
        locId =
          storedUser.location_id ||
          storedUser.locationId ||
          storedUser.loc_id ||
          null;
      }

      if (!locId) {
        throw new Error(
          "Location ID is missing. Please contact your administrator."
        );
      }

      const { latitude, longitude } = await getCurrentPosition();

      const res = await fetch(`${API_BASE_URL}/clock-in`, {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({
          location_id: locId,
          shift_id: activeShift.shift_id,
          latitude,
          longitude,
        }),
      });

      if (!res.ok) {
        let msg = "Could not clock in.";
        try {
          const err = await res.json();
          if (err?.message) msg = err.message;
        } catch {}
        throw new Error(msg);
      }

      const data = await res.json();
      const info = data.data || data.attendance || data;

      const displayTime = info.check_in_time
        ? formatTime(info.check_in_time)
        : new Date().toLocaleTimeString();

      setLastReportIn(displayTime);
      setIsWorking(true);
      setStatus("✅ You are now clocked in!");
      notifyAdmin(`Student reported IN at ${displayTime}`);

      // Refresh status after clock-in
      await loadClockStatus();
    } catch (error) {
      console.error("Clock-in error:", error);
      setStatus(`❌ ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // ==========================
  // Clock OUT
  // ==========================
  const handleReportOut = async () => {
    if (!isWorking) {
      setStatus(
        "❌ You are not currently working. Please report in first."
      );
      return;
    }

    try {
      setLoading(true);

      if (!activeShift || !activeShift.shift_id) {
        throw new Error("Shift info missing for clock out.");
      }

      const { latitude, longitude } = await getCurrentPosition();

      const res = await fetch(`${API_BASE_URL}/clock-out`, {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({
          shift_id: activeShift.shift_id,
          latitude,
          longitude,
        }),
      });

      if (!res.ok) {
        let msg = "Could not clock out.";
        try {
          const err = await res.json();
          if (err?.message) msg = err.message;
        } catch {}
        throw new Error(msg);
      }

      const data = await res.json();
      const info = data.data || data.attendance || data;

      const displayTime = info.check_out_time
        ? formatTime(info.check_out_time)
        : new Date().toLocaleTimeString();

      setLastReportOut(displayTime);
      setIsWorking(false);
      setStatus("✅ You are now clocked out!");
      notifyAdmin(`Student reported OUT at ${displayTime}`);

      // Refresh status
      await loadClockStatus();
    } catch (error) {
      console.error("Clock-out error:", error);
      setStatus(`❌ ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-in-out-page">
      <h1>Report In/Out</h1>
      <p>Track your attendance and working hours</p>

      {/* Show shift info if available */}
      {activeShift && (
        <div className="shift-info">
          <p>
            <strong>Today's Shift:</strong>{" "}
            {formatTime(activeShift.start_time)} -{" "}
            {formatTime(activeShift.end_time)}{" "}
            ({activeShift.location_name || "Library"})
          </p>
        </div>
      )}

      {/* Current Status Card */}
      <div className="status-card">
        <div className="card-header">
          <h2>Current Status</h2>
          <span
            className={`status-badge ${
              isWorking ? "working" : "not-reported"
            }`}
          >
            {isWorking ? "Working" : "Not Currently Working"}
          </span>
        </div>

        <div className="status-content">
          <Clock size={48} className="clock-icon" />
          <h3>{isWorking ? "Currently Working" : "Not Currently Working"}</h3>
          <p>
            {isWorking
              ? "You are actively tracking your hours."
              : "Report in to start tracking your hours."}
          </p>
        </div>

        <div className="action-buttons">
          <button
            className="report-in-btn"
            onClick={handleReportIn}
            disabled={isWorking || loading}
          >
            <CheckCircle size={20} color="white" />{" "}
            {loading && !isWorking ? "Reporting In..." : "Report In"}
          </button>
          <button
            className="report-out-btn"
            onClick={handleReportOut}
            disabled={!isWorking || loading}
          >
            <XCircle size={20} color="white" />{" "}
            {loading && isWorking ? "Reporting Out..." : "Report Out"}
          </button>
        </div>
      </div>

      {/* Today's Activity Card */}
      <div className="activity-card">
        <h2>Today's Activity</h2>

        {lastReportIn || lastReportOut ? (
          <div className="activity-log">
            {lastReportIn && (
              <div className="log-item">
                <CheckCircle size={18} color="#ffffff" />
                <span>Reported In at {lastReportIn}</span>
              </div>
            )}
            {lastReportOut && (
              <div className="log-item">
                <XCircle size={18} color="#ffffff" />
                <span>Reported Out at {lastReportOut}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="no-activity">
            <Clock size={48} color="#ffffff" />
            <p>No activity recorded yet today</p>
          </div>
        )}
      </div>

      {/* Alert if no shift for today */}
      {noShiftMessage && (
        <div className="no-shift-banner">
          <span>⚠</span> {noShiftMessage}
        </div>
      )}

      {/* Status Message */}
      {status && (
        <p className={`status ${status.startsWith("✅") ? "success" : "error"}`}>
          {status}
        </p>
      )}
    </div>
  );
}

export default ReportInOut;
