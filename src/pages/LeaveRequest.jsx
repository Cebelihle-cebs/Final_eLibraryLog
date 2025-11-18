// src/pages/LeaveRequest.jsx
import React, { useState, useEffect } from "react";
import { Calendar, Send, FileUp } from "lucide-react";
import "../styles/LeaveRequest.scss";

const LEAVE_BASE_URL = "http://localhost:3100/api/v1/leave-requests";

const normalizeCampus = (value) =>
  (value || "").toString().trim().toLowerCase();

function LeaveRequest() {
  const [leaveType, setLeaveType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [status, setStatus] = useState("");
  const [campus, setCampus] = useState("");
  const [loadingCampus, setLoadingCampus] = useState(true);
  const [proofFile, setProofFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    try {
      const rawUser = localStorage.getItem("user");
      const user = rawUser ? JSON.parse(rawUser) : null;
      const storedCampus = user?.campus || localStorage.getItem("campus") || "";
      setCampus(storedCampus);
      console.log("[LeaveRequest] campus:", storedCampus);
    } catch {
      setCampus("");
    } finally {
      setLoadingCampus(false);
    }
  }, []);

  const normalizedCampus = normalizeCampus(campus);

  const handleSendRequest = async (e) => {
    e.preventDefault();
    setStatus("");

    if (!leaveType || !startDate || !endDate || !reason) {
      setStatus("Please fill in all required fields.");
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      setStatus("Start date must be before end date.");
      return;
    }

    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      localStorage.getItem("jwt") ||
      localStorage.getItem("authToken");

    if (!token) {
      setStatus("You are not logged in. Please sign in again.");
      return;
    }

    const formData = new FormData();
    formData.append("reason", reason);
    formData.append("start_Date", new Date(startDate).toISOString());
    formData.append("end_date", new Date(endDate).toISOString());
    formData.append("leave_type", leaveType); // must match enum: SICK, MATERNITY_LEAVE, etc.

    if (proofFile) {
      formData.append("proof", proofFile);
    }

    try {
      setSubmitting(true);
      const res = await fetch(`${LEAVE_BASE_URL}/createLeaveRequest`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const msg =
          data?.message || `Failed to submit leave request (status ${res.status})`;
        throw new Error(msg);
      }

      setStatus("✅ Leave request submitted successfully!");
      setLeaveType("");
      setStartDate("");
      setEndDate("");
      setReason("");
      setProofFile(null);
    } catch (err) {
      console.error("Error submitting leave request:", err);
      setStatus(`❌ ${err.message || "Error submitting leave request"}`);
    } finally {
      setSubmitting(false);
    }
  };

  
  if (loadingCampus) {
    return (
      <div className="leave-request-page">
        <h1>Leave Request</h1>
        <p>Loading campus information…</p>
      </div>
    );
  }

  // Only Emalahleni students can see/submit
  if (normalizedCampus !== "emalahleni") {
    return (
      <div className="leave-request-page restricted">
        <h1>Leave Request</h1>
        <p>🚫 Access Denied</p>
        <p>
          Leave requests are only available to student assistants in the
          Emalahleni campus.
        </p>
      </div>
    );
  }

  // Normal form for Emalahleni students
  return (
    <div className="leave-request-page">
      <h1>Leave Request</h1>
      <p>Submit and manage your leave requests</p>

      <div className="request-container">
        <div className="new-request-card">
          <h2>
            <Calendar size={22} /> Submit New Request
          </h2>

          <form onSubmit={handleSendRequest}>
            <div className="form-group">
              <label>Leave Type</label>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value)}
                required
              >
                <option value="">-- Select Leave Type --</option>
                {/* Values must match enum Leave_Type in Prisma */}
                <option value="SICK">Sick Leave</option>
                <option value="MATERNITY_LEAVE">Maternity Leave</option>
                <option value="FAMILY_RESPONSIBILITY">
                  Family Responsibility Leave
                </option>
                <option value="DAY_OFF">Day Off</option>
              </select>
            </div>

            <div className="form-group">
              <label>Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                min={today}
                required
              />
            </div>

            <div className="form-group">
              <label>End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate || today}
                required
              />
            </div>

            <div className="form-group">
              <label>Reason</label>
              <textarea
                placeholder="Please provide a reason for your leave request..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={4}
                required
              />
            </div>

            <div className="form-group">
              <label>Upload Proof (optional)</label>
              <div className="file-input">
                <label className="file-label">
                  <FileUp size={18} />
                  <span>{proofFile ? proofFile.name : "Choose file…"}</span>
                  <input
                    type="file"
                    onChange={(e) => setProofFile(e.target.files[0] || null)}
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="submit-request-btn"
              disabled={submitting}
            >
              <Send size={20} />{" "}
              {submitting ? "Submitting…" : "Submit Request"}
            </button>
          </form>
        </div>
      </div>

      {status && (
        <p className={`status ${status.startsWith("✅") ? "success" : "error"}`}>
          {status}
        </p>
      )}
    </div>
  );
}

export default LeaveRequest;
