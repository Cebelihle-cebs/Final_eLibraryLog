// src/pages/AdminHoursPage.jsx
import React, { useState } from "react";
import { Clock, Calendar } from "lucide-react";
import CalendarComp from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "../styles/HoursWorked.scss";

function HoursWorked() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedStudent, setSelectedStudent] = useState("");

  // Mock data for students
  const students = [
    { id: 1, name: "John Smith" },
    { id: 2, name: "Jane Doe" },
    { id: 3, name: "Michael Johnson" },
    { id: 4, name: "Emily Wilson" },
  ];

  // Mock monthly hours data by student id
  const allHoursWorked = {
    1: [
      { date: "2025-10-01", activity: "Library Duty", hours: 3 },
      { date: "2025-10-02", activity: "Lab Assistant", hours: 4 },
      { date: "2025-10-05", activity: "Office Hours", hours: 3 },
    ],
    2: [
      { date: "2025-10-01", activity: "Math Tutorial", hours: 2 },
      { date: "2025-10-03", activity: "Library Duty", hours: 3 },
    ],
    3: [
      { date: "2025-10-02", activity: "Lab Assistant", hours: 4 },
      { date: "2025-10-04", activity: "Study Group", hours: 3 },
    ],
    4: [
      { date: "2025-10-01", activity: "Office Hours", hours: 3 },
      { date: "2025-10-05", activity: "Library Duty", hours: 3 },
    ],
  };

  const hoursWorked = selectedStudent ? allHoursWorked[selectedStudent] || [] : [];

  const totalHours = hoursWorked.reduce((acc, item) => acc + item.hours, 0);

  return (
    <div className="admin-hours-page">
      <h1>Monthly Hours Worked by Student</h1>
      <p>Select a student to view their monthly working hours</p>

      {/* Student Selector */}
      <div className="student-selector">
        <label>Select Student:</label>
        <select
          value={selectedStudent}
          onChange={(e) => setSelectedStudent(e.target.value)}
        >
          <option value="">-- Select Student --</option>
          {students.map((student) => (
            <option key={student.id} value={student.id}>
              {student.name}
            </option>
          ))}
        </select>
      </div>

      {selectedStudent && (
        <>
          {/* Calendar */}
          <div className="calendar-section">
            <CalendarComp onChange={setSelectedDate} value={selectedDate} />
          </div>

          {/* Summary Cards */}
          <div className="summary-cards">
            <div className="summary-card">
              <h4>Total Hours This Month</h4>
              <p className="value">{totalHours}h</p>
            </div>
            <div className="summary-card">
              <h4>Days Worked</h4>
              <p className="value">{hoursWorked.length}</p>
            </div>
          </div>

          {/* Hours List */}
          <div className="hours-list">
            {hoursWorked.map((item, index) => (
              <div key={index} className="hours-item">
                <div className="date">
                  <Calendar size={16} color="#6b7280" />
                  <span>{item.date}</span>
                </div>
                <div className="activity">{item.activity}</div>
                <div className="hours">
                  <Clock size={16} color="#6b7280" />
                  <span>{item.hours}h</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default HoursWorked;
