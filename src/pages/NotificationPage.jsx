// src/pages/NotificationPage.jsx
import React, { useState } from "react";
import { Send, ArrowLeft, User } from "lucide-react";
import "../styles/NotificationPage.scss";

function NotificationPage() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [status, setStatus] = useState("");
  const [isSending, setIsSending] = useState(false);

  // Mock data for students (in a real app, this would come from an API)
  const students = [
    { id: 1, name: "John Smith", email: "john.smith@university.edu", role: "Student Assistant" },
    { id: 2, name: "Jane Doe", email: "jane.doe@university.edu", role: "Student Assistant" },
    { id: 3, name: "Michael Johnson", email: "michael.johnson@university.edu", role: "Student Assistant" },
    { id: 4, name: "Emily Wilson", email: "emily.wilson@university.edu", role: "Student Assistant" },
    { id: 5, name: "David Brown", email: "david.brown@university.edu", role: "Student Assistant" }
  ];

  const handleStudentSelect = (studentId) => {
    if (selectedStudents.includes(studentId)) {
      setSelectedStudents(selectedStudents.filter(id => id !== studentId));
    } else {
      setSelectedStudents([...selectedStudents, studentId]);
    }
  };

  const handleSelectAll = () => {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map(student => student.id));
    }
  };

  const handleSendNotification = (e) => {
    e.preventDefault();
    
    if (!subject || !message) {
      return setStatus("Please fill in all required fields.");
    }
    
    if (selectedStudents.length === 0) {
      return setStatus("Please select at least one student to notify.");
    }
    
    setIsSending(true);
    
    // Simulate sending notification
    setTimeout(() => {
      setIsSending(false);
      setStatus(`✅ Notification sent successfully to ${selectedStudents.length} student${selectedStudents.length > 1 ? 's' : ''}!`);
      
      // Reset form
      setSubject("");
      setMessage("");
      setSelectedStudents([]);
    }, 1500);
  };

  const handleBack = () => {
    // In a real app, this would navigate back to the previous page
    window.history.back();
  };

  return (
    <div className="notification-page">
      {/* Header */}
      <div className="page-header">
        <button className="back-button" onClick={handleBack}>
          <ArrowLeft size={20} />
        </button>
        <h1>Send Notification</h1>
      </div>

      {/* Form */}
      <form onSubmit={handleSendNotification} className="notification-form">
        {/* Subject Field */}
        <div className="form-group">
          <label htmlFor="subject">Subject</label>
          <input
            id="subject"
            type="text"
            placeholder="Enter notification subject..."
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />
        </div>

        {/* Message Field */}
        <div className="form-group">
          <label htmlFor="message">Message</label>
          <textarea
            id="message"
            placeholder="Enter your notification message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows="6"
            required
          />
        </div>

        {/* Student Selection */}
        <div className="form-group">
          <label>Select Students</label>
          <div className="student-selector">
            <div className="selector-header">
              <div className="select-all">
                <input
                  type="checkbox"
                  checked={selectedStudents.length === students.length && students.length > 0}
                  onChange={handleSelectAll}
                />
                <span>Select All</span>
              </div>
              <div className="student-count">
                {selectedStudents.length} selected of {students.length}
              </div>
            </div>
            
            <div className="student-list">
              {students.map(student => (
                <div key={student.id} className="student-item">
                  <input
                    type="checkbox"
                    checked={selectedStudents.includes(student.id)}
                    onChange={() => handleStudentSelect(student.id)}
                  />
                  <div className="student-info">
                    <div className="student-name">{student.name}</div>
                    <div className="student-email">{student.email}</div>
                    <div className="student-role">{student.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Send Button - Moved up */}
        <button 
          type="submit" 
          className="send-notification-btn"
          disabled={isSending}
        >
          {isSending ? (
            <>
              <span className="loading-spinner"></span>
              Sending...
            </>
          ) : (
            <>
              <Send size={20} />
              Send Notification
            </>
          )}
        </button>
      </form>

      {/* Status Message */}
      {status && (
        <div className={`status-message ${status.startsWith('✅') ? 'success' : 'error'}`}>
          {status}
        </div>
      )}
    </div>
  );
}

export default NotificationPage;