// src/pages/ReportDisruption.jsx
import React, { useState, useContext } from "react";
import "../styles/ReportDisruption.scss";
import { AlertTriangle, MapPin, Send } from "lucide-react";
import { ReportContext } from "../context/ReportContext";

const API_BASE_URL = "http://localhost:3100/api/v1/report-disruption";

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

// Map UI type → backend enum ClosureType
const mapTypeToClosureEnum = (type) => {
  switch (type) {
    case "Protest":
      return "INSTITUTIONAL_STRIKE";
    case "Technical Issue":
    case "Maintenance Problem":
    case "Library renovation":
      return "MAINTENANCE";
    default:
      return "OTHER";
  }
};

// Map campus → location_id (from your DB: Emalahleni=1, Polokwane=2)
const campusToLocationId = (campusRaw) => {
  const campus = (campusRaw || "").toUpperCase();
  if (campus === "EMALAHLENI") return 1;
  if (campus === "POLOKWANE") return 2;
  // fallback if anything else
  return 1;
};

function ReportDisruption() {
  const [form, setForm] = useState({
    date: "",
    location: "",
    type: "",
    description: "",
  });
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const { addReport } = useContext(ReportContext);

  const disturbanceTypes = [
    "Protest",
    "Technical Issue",
    "Maintenance Problem",
    "Library renovation",
    "Other",
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.date || !form.location || !form.type || !form.description) {
      setStatus("❌ Please fill in all required fields.");
      return;
    }

    setStatus("");
    setLoading(true);

    try {
      // figure out if current user is admin, and which campus they belong to
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      const isAdmin =
        storedUser.role === "admin" || storedUser.role === "ADMIN";
      const campus = storedUser.campus || storedUser.CAMPUS;

      // basic body every caller sends
      const baseBody = {
        closure_date: form.date,
        // include human-readable location in reason text
        reason: `${form.location} - ${form.description}`,
        closure_type: mapTypeToClosureEnum(form.type),
      };

      // backend requires loc_id or locations for ADMIN
      let finalBody = baseBody;

      if (isAdmin) {
        const loc_id = campusToLocationId(campus);
        finalBody = {
          ...baseBody,
          loc_id, // 👈 this is what fixes the “Missing required field: loc_id” error
        };
      }

      const res = await fetch(`${API_BASE_URL}/report`, {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify(finalBody),
      });

      if (!res.ok) {
        let message = "Failed to submit disruption report";
        try {
          const err = await res.json();
          if (err && err.message) message = err.message;
        } catch {
          const text = await res.text();
          if (text) message = text;
        }
        throw new Error(message);
      }

      const data = await res.json();
      console.log("Disruption created:", data);

      // keep your local context in sync
      addReport({
        date: form.date,
        location: form.location,
        type: form.type,
        description: form.description,
      });

      // student notifications (localStorage)
      const existingNotifications =
        JSON.parse(localStorage.getItem("studentNotifications")) || [];
      const newNotification = {
        id: Date.now(),
        title: "New Disruption Report",
        message: `A new ${form.type} has been reported at ${form.location} on ${
          form.date
        }. Description: ${form.description}`,
        timestamp: new Date().toLocaleString(),
        read: false,
      };
      localStorage.setItem(
        "studentNotifications",
        JSON.stringify([newNotification, ...existingNotifications])
      );

      setStatus(
        "✅ Disruption report submitted successfully! Students have been notified."
      );
      setForm({ date: "", location: "", type: "", description: "" });
    } catch (err) {
      console.error("Error submitting disruption:", err);
      setStatus(`❌ ${err.message || "Failed to submit disruption report"}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-container">
      <div className="report-card">
        <h2 className="form-title">
          <AlertTriangle className="icon" /> Disruption Details
        </h2>

        <form onSubmit={handleSubmit} className="report-form">
          <div className="form-group">
            <label>Date *</label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Location *</label>
            <div className="input-with-icon">
              <MapPin size={16} color="#64748b" />
              <input
                type="text"
                name="location"
                placeholder="e.g. Library Study Area, Building 54"
                value={form.location}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Type of Disturbance *</label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              required
            >
              <option value="">Select type</option>
              {disturbanceTypes.map((type, index) => (
                <option key={index} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              name="description"
              rows="4"
              placeholder="Describe what happened..."
              value={form.description}
              onChange={handleChange}
              required
            ></textarea>
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            <Send size={18} /> {loading ? "Submitting..." : "Submit Report"}
          </button>

          {status && (
            <p
              className={`status-message ${
                status.startsWith("✅") ? "success" : "error"
              }`}
            >
              {status}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

export default ReportDisruption;
