import React, { useState } from "react";
import "../styles/report-in-out.scss";

const ClockIcon = () => (
  <div className="icon-container clock">
    <svg width="60" height="60" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="#cbd5e1" strokeWidth="2" />
      <path d="M12 7v5l3 3" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  </div>
);

const CheckIcon = () => (
  <div className="icon-container check">
    <svg width="60" height="60" viewBox="0 0 24 24" fill="none">
      <path d="M9 12.75l2 2 4-4" stroke="#16a34a" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  </div>
);

const ReportInOut = () => {
  const [isWorking, setIsWorking] = useState(false);
  const [activityLog, setActivityLog] = useState([]);
  const [reportedInAt, setReportedInAt] = useState("");

  const handleReportIn = () => {
    const t = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setIsWorking(true);
    setReportedInAt(t);
    setActivityLog((prev) => [...prev, { action: "Reported In", time: t }]);
  };

  const handleReportOut = () => {
    const t = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setIsWorking(false);
    setActivityLog((prev) => [...prev, { action: "Reported Out", time: t }]);
  };

  return (
    <section className="report-section">
      <div className="header">
        <h1>Report In/Out</h1>
        <p>Track your attendance and working hours</p>
      </div>

      <div className="status-card">
        <span className={`badge ${isWorking ? "active" : "inactive"}`}>
          {isWorking ? "Reported In" : "Not Reported"}
        </span>

        <h2>Current Status</h2>

        <div className="status-content">
          {isWorking ? <CheckIcon /> : <ClockIcon />}

          <p className="primary">
            {isWorking ? "You're Currently Working" : "Not Currently Working"}
          </p>

          <p className="secondary">
            {isWorking ? (
              <>
                Reported in at: <span>{reportedInAt}</span>
              </>
            ) : (
              "Report in to start tracking your hours"
            )}
          </p>
        </div>

        <div className="report-buttons">
          <button
            onClick={handleReportIn}
            className={`in ${isWorking ? "disabled" : ""}`}
            disabled={isWorking}
          >
            ✔ Report In
          </button>

          <button
            onClick={handleReportOut}
            className={`out ${!isWorking ? "disabled" : ""}`}
            disabled={!isWorking}
          >
            ✖ Report Out
          </button>
        </div>
      </div>

      <div className="activity-card">
        <h2>Today's Activity</h2>

        {activityLog.length === 0 ? (
          <div className="no-activity">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="#d1d5db" strokeWidth="2" />
              <path d="M12 7v5l3 3" stroke="#9ca3af" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            <p>No activity recorded yet today</p>
          </div>
        ) : (
          <ul className="activity-list">
            {activityLog.map((log, index) => (
              <li key={index}>
                <span>{log.action}</span>
                <span>{log.time}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

export default ReportInOut;
