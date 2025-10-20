import React, { useMemo, useState } from "react";
import "../styles/ShiftExchange.scss";

// --- Mock data (replace with API calls later) ---
const MY_SHIFTS = [
  { id: "m1", date: "2025-10-14", start: "08:00", end: "12:00", location: "lcenter 2" },
  { id: "m2", date: "2025-10-15", start: "08:00", end: "12:00", location: "lcenter 3" },
  { id: "m3", date: "2025-10-17", start: "08:00", end: "12:00", location: "lcenter 1" },
];

const COLLEAGUE_SHIFTS = [
  { id: "c1", who: "Charlie", date: "2025-10-14", start: "08:00", end: "12:00", location: "lcenter 2" },
  { id: "c2", who: "Alice",   date: "2025-10-15", start: "12:00", end: "16:00", location: "lcenter 3" },
  { id: "c3", who: "Bob",     date: "2025-10-17", start: "16:00", end: "22:00", location: "lcenter 1" },
];

const fmtTime = (s, e) => `${s} - ${e}`;

export default function ShiftExchange() {
  // Form state
  const [myShiftId, setMyShiftId] = useState(MY_SHIFTS[0]?.id ?? "");
  const [colShiftId, setColShiftId] = useState(COLLEAGUE_SHIFTS[0]?.id ?? "");
  const [message, setMessage] = useState("");

  // Lists
  const [sent, setSent] = useState([
    {
      id: "r1",
      with: "Charlie",
      status: "Pending",
      my: MY_SHIFTS[0],
      their: COLLEAGUE_SHIFTS[0],
      msg: "sick",
      createdAt: "2025-10-14",
    },
  ]);

  const [received, setReceived] = useState([
    {
      id: "rq1",
      from: "Alice",
      status: "Pending",
      their: COLLEAGUE_SHIFTS[1], // requester’s shift
      mine: MY_SHIFTS[1],         // the one they want from you
      msg: "Can we swap because of a doctor appointment?",
    },
    {
      id: "rq2",
      from: "Bob",
      status: "Accepted",
      their: COLLEAGUE_SHIFTS[2],
      mine: MY_SHIFTS[2],
      msg: "",
    },
  ]);

  const myShift = useMemo(
    () => MY_SHIFTS.find((s) => s.id === myShiftId),
    [myShiftId]
  );
  const colShift = useMemo(
    () => COLLEAGUE_SHIFTS.find((s) => s.id === colShiftId),
    [colShiftId]
  );

  function submitRequest(e) {
    e.preventDefault();
    if (!myShift || !colShift) return;

    setSent((prev) => [
      {
        id: `r-${Date.now()}`,
        with: colShift.who,
        status: "Pending",
        my: myShift,
        their: colShift,
        msg: message || "",
        createdAt: colShift.date,
      },
      ...prev,
    ]);
    setMessage("");
  }

  function approve(id) {
    setReceived((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "Accepted" } : r))
    );
  }
  function reject(id) {
    setReceived((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "Rejected" } : r))
    );
  }

  return (
    <div className="shiftx-page">
      <div className="panel">
        <h1 className="title">Shift Exchange Request</h1>

        {/* Request Form */}
        <form className="card form" onSubmit={submitRequest}>
          <div className="field">
            <label>Your Shift</label>
            <select
              value={myShiftId}
              onChange={(e) => setMyShiftId(e.target.value)}
            >
              {MY_SHIFTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.date} — {fmtTime(s.start, s.end)}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Colleague’s Available Shifts</label>
            <select
              value={colShiftId}
              onChange={(e) => setColShiftId(e.target.value)}
            >
              {COLLEAGUE_SHIFTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.who}: {s.date} — {fmtTime(s.start, s.end)}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Message</label>
            <textarea
              placeholder="Reason to swap"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <button className="primary" type="submit">
            Send Exchange Request
          </button>
        </form>

        {/* Sent Shifts */}
        <h2 className="section-title">Sent Shifts</h2>
        <div className="stack">
          {sent.map((req) => (
            <article className="card req" key={req.id}>
              <div className="row between">
                <div className="who">
                  <strong>With:</strong> {req.with}
                </div>
                <span className={`badge ${req.status.toLowerCase()}`}>
                  {req.status}
                </span>
              </div>

              <ul className="bullets">
                <li>
                  <span>📅</span> <strong>Date:</strong> {req.their.date}
                </li>
                <li>
                  <span>⏱️</span>{" "}
                  <strong>Time:</strong> {fmtTime(req.their.start, req.their.end)}
                </li>
                <li>
                  <span>📍</span> <strong>Location:</strong> {req.their.location}
                </li>
                <li>
                  <span>🔁</span> <strong>Your shift:</strong> {req.my.date}
                </li>
                <li>
                  <span>🕒</span>{" "}
                  <strong>Your shift time:</strong>{" "}
                  {fmtTime(req.my.start, req.my.end)}
                </li>
                {req.msg ? (
                  <li>
                    <span>💬</span> <strong>Message:</strong> {req.msg}
                  </li>
                ) : null}
              </ul>
            </article>
          ))}
        </div>

        {/* Received Requests */}
        <h2 className="section-title">Received Requests</h2>
        <div className="stack">
          {received.map((r) => (
            <article className="card req" key={r.id}>
              <div className="row between">
                <div className="who">
                  <strong>From:</strong> {r.from}
                </div>
                <span className={`badge ${r.status.toLowerCase()}`}>
                  {r.status}
                </span>
              </div>

              <ul className="bullets">
                <li>
                  <span>📅</span> <strong>Their shift:</strong> {r.their.date}
                </li>
                <li>
                  <span>⏱️</span>{" "}
                  <strong>Their shift time:</strong>{" "}
                  {fmtTime(r.their.start, r.their.end)}
                </li>
                <li>
                  <span>📍</span> <strong>Location:</strong> {r.their.location}
                </li>
                <li>
                  <span>📅</span> <strong>Your shift:</strong> {r.mine.date}
                </li>
                <li>
                  <span>🕒</span>{" "}
                  <strong>Your shift time:</strong>{" "}
                  {fmtTime(r.mine.start, r.mine.end)}
                </li>
                {r.msg ? (
                  <li>
                    <span>💬</span> <strong>Message:</strong> {r.msg}
                  </li>
                ) : null}
              </ul>

              <div className="row gap actions">
                <button
                  type="button"
                  className="btn approve"
                  onClick={() => approve(r.id)}
                  disabled={r.status !== "Pending"}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="btn reject"
                  onClick={() => reject(r.id)}
                  disabled={r.status !== "Pending"}
                >
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

