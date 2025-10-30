import React, { useState } from "react";
import "../styles/ViewSchedule.scss";

const ViewSchedule = () => {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  const times = ["08:00-10:00", "10:00-12:00", "12:00-14:00", "14:00-16:00"];

  // State for draft timetable (current editable one)
  const [timetable, setTimetable] = useState(
    Array(days.length)
      .fill()
      .map(() => Array(times.length).fill(""))
  );

  // State to toggle visibility of "All Timetables" view
  const [showAllTimetables, setShowAllTimetables] = useState(false);

  // State to store selected file
  const [selectedFile, setSelectedFile] = useState(null);

  // Mock data for 3 student assistants
  const studentAssistants = [
    {
      name: "Alice Johnson",
      schedule: [
        ["Lab Support", "Office Hours", "Study Group", "Tutoring"],
        ["Office Hours", "Lab Support", "Tutoring", "Study Group"],
        ["Study Group", "Tutoring", "Lab Support", "Office Hours"],
        ["Tutoring", "Study Group", "Office Hours", "Lab Support"],
        ["Lab Support", "Tutoring", "Study Group", "Office Hours"],
      ],
    },
    {
      name: "Ben Carter",
      schedule: [
        ["Tutoring", "Lab Support", "Office Hours", "Study Group"],
        ["Study Group", "Tutoring", "Lab Support", "Office Hours"],
        ["Office Hours", "Study Group", "Tutoring", "Lab Support"],
        ["Lab Support", "Office Hours", "Study Group", "Tutoring"],
        ["Tutoring", "Study Group", "Office Hours", "Lab Support"],
      ],
    },
    {
      name: "Cara Lee",
      schedule: [
        ["Study Group", "Tutoring", "Lab Support", "Office Hours"],
        ["Lab Support", "Study Group", "Tutoring", "Office Hours"],
        ["Tutoring", "Office Hours", "Study Group", "Lab Support"],
        ["Office Hours", "Lab Support", "Tutoring", "Study Group"],
        ["Study Group", "Office Hours", "Lab Support", "Tutoring"],
      ],
    },
  ];

  const handleCellChange = (dayIndex, timeIndex, value) => {
    const updated = [...timetable];
    updated[dayIndex][timeIndex] = value;
    setTimetable(updated);
  };

  const handleSave = () => {
    alert("Timetable saved successfully!");
    console.log(timetable);
  };

  const handleDownload = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Day / Time," + times.join(",") + "\n";

    timetable.forEach((row, i) => {
      const rowData = [days[i], ...row].join(",");
      csvContent += rowData + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Student_Assistant_Timetable.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleViewAllClick = () => {
    setShowAllTimetables(true);
  };

  const handleBackToDraft = () => {
    setShowAllTimetables(false);
  };

  // ✅ Handle file selection
  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  // ✅ Handle CSV file upload + notify students
  const handleUpload = () => {
    if (!selectedFile) {
      alert("Please select a file first!");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const rows = text.trim().split("\n").slice(1); // skip header row
      const newTimetable = rows.map((row) => {
        const cols = row.split(",").slice(1); // remove the "Day / Time" column
        return cols;
      });

      if (newTimetable.length !== days.length) {
        alert("Invalid file format. Please check your CSV file.");
        return;
      }

      setTimetable(newTimetable);

      // ✅ Send notification to students
      const newNotification = {
        id: Date.now(),
        title: "New Timetable Uploaded",
        message:
          "A new student assistant timetable has been uploaded. Please review it in your schedule.",
        timestamp: new Date().toLocaleString(),
        read: false,
      };

      const existingNotifications =
        JSON.parse(localStorage.getItem("studentNotifications")) || [];
      localStorage.setItem(
        "studentNotifications",
        JSON.stringify([newNotification, ...existingNotifications])
      );

      alert("Timetable uploaded successfully! Students have been notified.");
    };

    reader.readAsText(selectedFile);
  };

  return (
    <div className="view-schedule">
      <h1>Student Assistants' Timetable</h1>

      {!showAllTimetables ? (
        <>
          <div className="view-section">
            <h2>All Student Assistant Timetables</h2>
            <button className="primary-btn" onClick={handleViewAllClick}>
              View All Timetables
            </button>
          </div>

          <div className="schedule-draft">
            <h2>Schedule Details & Notes</h2>

            <div className="timetable-grid">
              <table>
                <thead>
                  <tr>
                    <th>Day / Time</th>
                    {times.map((time, i) => (
                      <th key={i}>{time}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {days.map((day, dayIndex) => (
                    <tr key={dayIndex}>
                      <td className="day">{day}</td>
                      {times.map((_, timeIndex) => (
                        <td key={timeIndex}>
                          <input
                            type="text"
                            value={timetable[dayIndex][timeIndex]}
                            placeholder="Enter activity"
                            onChange={(e) =>
                              handleCellChange(dayIndex, timeIndex, e.target.value)
                            }
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="draft-actions">
              <button className="secondary-btn" onClick={handleSave}>
                Save Draft
              </button>
              <button className="download-btn" onClick={handleDownload}>
                Download Timetable
              </button>
            </div>
          </div>

          <div className="upload-section">
            <h2>Upload Final Schedule</h2>
            <input type="file" accept=".csv" onChange={handleFileChange} />
            <button className="upload-btn" onClick={handleUpload}>
              Upload
            </button>
          </div>
        </>
      ) : (
        <div className="all-timetables-view">
          <h2>All Student Assistant Timetables</h2>
          <button className="back-btn" onClick={handleBackToDraft}>
            ← Back to Draft
          </button>

          <div className="timetable-list">
            {studentAssistants.map((assistant, index) => (
              <div key={index} className="assistant-timetable-card">
                <h3>{assistant.name}'s Timetable</h3>
                <div className="timetable-grid">
                  <table>
                    <thead>
                      <tr>
                        <th>Day / Time</th>
                        {times.map((time, i) => (
                          <th key={i}>{time}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {days.map((day, dayIndex) => (
                        <tr key={dayIndex}>
                          <td className="day">{day}</td>
                          {times.map((_, timeIndex) => (
                            <td key={timeIndex}>
                              {assistant.schedule[dayIndex][timeIndex]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewSchedule;
