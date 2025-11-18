// ViewSchedule.jsx
import React, { useMemo, useState } from "react";
import "../styles/ViewSchedule.scss";
import { CalendarDays } from "lucide-react";

const API_BASE_URL = "http://localhost:3100/api/v1";

const ViewSchedule = () => {
  const [studentId, setStudentId] = useState("");
  const [schedule, setSchedule] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const token = localStorage.getItem("token");

  // Try to infer the admin's location from stored user data (fallback to 1)
  const getLocationId = () => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      return (
        storedUser.location_id ||
        storedUser.locationId ||
        storedUser.loc_id ||
        1
      );
    } catch {
      return 1;
    }
  };

  //  Generate schedule with Gemini + remap student IDs to real DB IDs
  const handleGenerateSchedule = async () => {
    try {
      setIsGenerating(true);
      const location_id = getLocationId();

      // 1 Call generate-schedule (Gemini)
      const scheduleRes = await fetch(
        `${API_BASE_URL}/schedule/generate-schedule`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // authenticate("admin")
          },
          body: JSON.stringify({ location_id }),
        }
      );

      const scheduleData = await scheduleRes.json();
      if (!scheduleRes.ok || scheduleData.success === false) {
        throw new Error(
          scheduleData.message ||
            scheduleData.error ||
            "Failed to generate schedule"
        );
      }

      const generated = scheduleData.schedule || [];

      //  Get real student assistants for this campus/location
      const assistantsRes = await fetch(
        `${API_BASE_URL}/student-assistants/displayAllStudentAssistants`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const assistantsData = await assistantsRes.json();
      if (!assistantsRes.ok || assistantsData.success === false) {
        throw new Error(
          assistantsData.message ||
            assistantsData.error ||
            "Failed to load student assistants"
        );
      }

      const allAssistants = assistantsData.data || [];

      // Filter assistants that work in this location
      const assistantsInLocation = allAssistants.filter(
        (sa) => sa.location_id === location_id
      );

      const assistantIds = assistantsInLocation.map(
        (sa) => sa.stud_Assistance_id
      );

      if (assistantIds.length === 0) {
        alert(
          "No active student assistants found for this location. Cannot map schedule."
        );
        return;
      }

      //  Remap AI-generated studAssistance_id -> real DB stud_Assistance_id
      const remappedSchedule = generated.map((entry, index) => {
        const original =
          Number(entry.studAssistance_id ?? entry.studAssi_id) || 0;

        // If Gemini gave 1..N, treat it as "order" and map to actual list; otherwise fall back to index.
        const position =
          original > 0
            ? (original - 1) % assistantIds.length
            : index % assistantIds.length;

        const realId = assistantIds[position];

        return {
          ...entry,
          studAssistance_id: realId,
        };
      });

      setSchedule(remappedSchedule);
      alert("Shift schedule generated successfully ✅");
    } catch (err) {
      console.error("❌ Error generating schedule:", err);
      alert(err.message || "Error generating schedule");
    } finally {
      setIsGenerating(false);
    }
  };

  //  Save schedule to DB
  const handleSaveSchedule = async () => {
    if (!schedule.length) {
      alert("No schedule to save. Please generate a schedule first.");
      return;
    }

    try {
      setIsSaving(true);

      const res = await fetch(`${API_BASE_URL}/schedule/save-schedule`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // authenticate("admin")
        },
        body: JSON.stringify({ schedule }),
      });

      const data = await res.json();

      if (!res.ok || data.success === false) {
        throw new Error(
          data.message || data.error || "Failed to save schedule"
        );
      }

      alert(data.message || "Schedule saved successfully ✅");
      console.log("Saved shifts:", data);
    } catch (err) {
      console.error("❌ Error saving schedule:", err);
      alert(err.message || "Error saving schedule");
    } finally {
      setIsSaving(false);
    }
  };

  //  Client-side filter by Student ID
  const filteredSchedule = useMemo(() => {
    if (!studentId) return schedule;
    return schedule.filter(
      (entry) =>
        String(entry.studAssistance_id ?? entry.studAssi_id) ===
        String(studentId)
    );
  }, [schedule, studentId]);

  return (
    <div className="view-schedule">
      <div className="top-bar">
        <button
          className="generate-btn"
          onClick={handleGenerateSchedule}
          disabled={isGenerating}
        >
          <span className="dot"></span>{" "}
          {isGenerating ? "Generating..." : "Generate Shift Schedule"}
        </button>

        <div className="filter-section">
          <label htmlFor="studentId">Filter by Student ID:</label>
          <input
            type="number"
            id="studentId"
            placeholder="e.g. 1"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
          />
          <button
            type="button"
            className="filter-btn"
            // filter happens automatically on change; button is decorative
          >
            🔍 Filter
          </button>
          <button
            type="button"
            className="save-btn"
            onClick={handleSaveSchedule}
            disabled={isSaving}
          >
            💾 {isSaving ? "Saving..." : "Save Schedule"}
          </button>
        </div>
      </div>

      <div className="schedule-section">
        <h2>
          <CalendarDays className="icon" /> Generated Monthly Schedule
        </h2>

        <table className="schedule-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Day</th>
              <th>Student ID</th>
              <th>Shift Start</th>
              <th>Shift End</th>
              <th>Hours</th>
              <th>Holiday</th>
              <th>Library Closure</th>
            </tr>
          </thead>
          <tbody>
            {filteredSchedule.length === 0 ? (
              <tr>
                <td colSpan={8} className="empty-message">
                  No schedule generated yet.
                </td>
              </tr>
            ) : (
              filteredSchedule.map((row, idx) => (
                <tr key={idx}>
                  <td>{row.date}</td>
                  <td>{row.day}</td>
                  <td>{row.studAssistance_id}</td>
                  <td>{row.shiftStart}</td>
                  <td>{row.shiftEnd}</td>
                  <td>
                    {row.hours ??
                      (() => {
                        // Fallback: compute hours from times if missing
                        const parse = (t) => {
                          if (!t) return 0;
                          const [h, m] = t.replace("h", ":").split(":");
                          return Number(h) + Number(m || 0) / 60;
                        };
                        const diff = parse(row.shiftEnd) - parse(row.shiftStart);
                        return diff > 0 ? diff : "";
                      })()}
                  </td>
                  <td>{row.isHoliday ? "Yes" : "No"}</td>
                  <td>{row.isLibraryClosure ? "Yes" : "No"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ViewSchedule;
