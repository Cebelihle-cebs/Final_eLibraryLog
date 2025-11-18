// UploadTimetable.jsx
import React, { useState } from "react";
import "../styles/SchedulePage.scss";

// NOTE: Backend saveTimetable only allows Monday–Saturday
const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const TimetablePage = () => {
  const [rows, setRows] = useState([
    { id: 1, day: "Monday", start: "", end: "", module: "INF3705" },
    { id: 2, day: "Tuesday", start: "", end: "", module: "INF3705" },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (id, field, value) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleAddRow = () => {
    setRows((prev) => [
      ...prev,
      {
        id: Date.now(),
        day: "Monday",
        start: "",
        end: "",
        module: "",
      },
    ]);
  };

  const handleRemoveRow = (id) => {
    setRows((prev) => prev.filter((row) => row.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setIsSubmitting(true);

      // 1️⃣ Basic validation – remove completely empty rows
      const cleanedRows = rows.filter(
        (r) => r.start && r.end && r.module && r.day
      );

      if (!cleanedRows.length) {
        alert("Please fill in at least one timetable row before submitting.");
        return;
      }

      // 2️⃣ Map to the structure expected by saveTimetable
      const timetable = cleanedRows.map(({ id, day, start, end, module }) => ({
        day,                 // Monday, Tuesday, ...
        start_time: start,   // "08:00"
        end_time: end,       // "10:00"
        module,              // e.g. "INF3705"
      }));

      // 3️⃣ Get JWT token of logged-in student assistant
      const token = localStorage.getItem("token"); // adjust key if different

      // 4️⃣ Send JSON to /schedule/submit-timetable
      const res = await fetch(
        "http://localhost:3100/api/v1/schedule/submit-timetable",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // authenticate("assistant")
          },
          body: JSON.stringify({ timetable }),
        }
      );

      const data = await res.json();

      if (!res.ok || data.success === false) {
        throw new Error(data.message || data.error || "Failed to save timetable");
      }

      alert(data.message || "Timetable saved successfully ✅");
      console.log("Saved timetable entries:", data);
    } catch (err) {
      console.error("❌ Error saving timetable:", err);
      alert(err.message || "Error saving timetable");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="timetable-page">
      <form className="timetable-card" onSubmit={handleSubmit}>
        <header className="timetable-card__header">
          <div className="timetable-card__icon" aria-hidden="true">
            <span className="timetable-card__icon-dot" />
          </div>
          <h1>Submit Your Timetable</h1>
        </header>

        <div className="timetable-card__table">
          <div className="timetable-card__row timetable-card__row--head">
            <div className="col col--day">Day</div>
            <div className="col">Start Time</div>
            <div className="col">End Time</div>
            <div className="col col--module">Module</div>
            <div className="col col--action">Action</div>
          </div>

          {rows.map((row) => (
            <div className="timetable-card__row" key={row.id}>
              <div className="col col--day">
                <select
                  value={row.day}
                  onChange={(e) => handleChange(row.id, "day", e.target.value)}
                >
                  {days.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col">
                <input
                  type="time"
                  value={row.start}
                  onChange={(e) =>
                    handleChange(row.id, "start", e.target.value)
                  }
                  required
                />
              </div>

              <div className="col">
                <input
                  type="time"
                  value={row.end}
                  onChange={(e) =>
                    handleChange(row.id, "end", e.target.value)
                  }
                  required
                />
              </div>

              <div className="col col--module">
                <input
                  type="text"
                  placeholder="INF3705"
                  value={row.module}
                  onChange={(e) =>
                    handleChange(row.id, "module", e.target.value)
                  }
                  required
                />
              </div>

              <div className="col col--action">
                <button
                  type="button"
                  className="btn btn--remove"
                  onClick={() => handleRemoveRow(row.id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <footer className="timetable-card__footer">
          <button
            type="button"
            className="btn btn--add"
            onClick={handleAddRow}
          >
            + Add Row
          </button>
          <button
            type="submit"
            className="btn btn--submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit Timetable"}
          </button>
        </footer>
      </form>
    </div>
  );
};

export default TimetablePage;
