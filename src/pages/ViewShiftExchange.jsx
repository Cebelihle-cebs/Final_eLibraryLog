// src/pages/ViewShiftExchange.jsx
import React, { useState } from "react";
import { FileText, Clock, User, Calendar, X } from "lucide-react";
import "../styles/ViewShiftExchange.scss";
import { useNavigate } from "react-router-dom";

function ViewShiftExchange() {
  const navigate = useNavigate();

  // Mock data — replace with API call later
  const shiftExchanges = [
    {
      id: 1,
      requester: "John Doe",
      date: "2025-02-15",
      time: "09:00 - 17:00",
      reason: "Medical appointment conflict",
      status: "pending",
    },
    {
      id: 2,
      requester: "Jane Smith",
      date: "2025-02-18",
      time: "13:00 - 21:00",
      reason: "Academic exam scheduled",
      status: "pending",
    },
    {
      id: 3,
      requester: "Mike Johnson",
      date: "2025-02-10",
      time: "09:00 - 17:00",
      reason: "Family event",
      status: "approved",
    },
  ];

  // Mock available replacements for pending requests
  const availableReplacements = {
    1: [
      { name: "Tom Brown", status: "Available" },
      { name: "Lisa Chen", status: "Available" },
    ],
    2: [
      { name: "Alex Rivera", status: "Available" },
      { name: "Jordan Lee", status: "Available" },
    ],
    3: [], // No replacements needed for approved
  };

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleViewDetails = (request) => {
    setSelectedRequest(request);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedRequest(null);
  };

  const handleAssign = (replacementName) => {
    console.log(`Assigned ${replacementName} to shift exchange ${selectedRequest.id}`);
    // TODO: Add API call
  };

  const handleApprove = () => {
    console.log("Approved shift exchange:", selectedRequest.id);
    // TODO: Add API call
    handleCloseModal();
  };

  const handleReject = () => {
    console.log("Rejected shift exchange:", selectedRequest.id);
    // TODO: Add API call
    handleCloseModal();
  };

  return (
    <div className="shift-exchange-page">
      <h1 className="page-title">All Shift Exchanges</h1>
      <p className="page-subtitle">
        Manage shift swaps between student assistants
      </p>

      <div className="exchange-table-container">
        <table className="exchange-table">
          <thead>
            <tr>
              <th>Requester</th>
              <th>Date</th>
              <th>Time</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {shiftExchanges.map((exchange) => (
              <tr key={exchange.id}>
                <td>
                  <div className="student-info">
                    <User size={16} color="#6b7280" />
                    <span>{exchange.requester}</span>
                  </div>
                </td>
                <td>
                  <div className="date-info">
                    <Calendar size={16} color="#6b7280" />
                    <span>{exchange.date}</span>
                  </div>
                </td>
                <td>
                  <div className="time-info">
                    <Clock size={16} color="#6b7280" />
                    <span>{exchange.time}</span>
                  </div>
                </td>
                <td>
                  <div className="reason-info">
                    <FileText size={16} color="#6b7280" />
                    <span>{exchange.reason}</span>
                  </div>
                </td>
                <td>
                  <span className={`status-badge ${exchange.status}`}>
                    {exchange.status}
                  </span>
                </td>
                <td>
                  <button
                    className="view-details-btn"
                    onClick={() => handleViewDetails(exchange)}
                  >
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal for Shift Exchange Details */}
      {isModalOpen && selectedRequest && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={handleCloseModal}>
              <X size={20} />
            </button>

            <h2 className="modal-title">Shift Exchange Details</h2>
            <p className="modal-subtitle">
              Review the request and available replacements
            </p>

            <div className="modal-body">
              <div className="detail-row">
                <div className="detail-label">Requester</div>
                <div className="detail-value">{selectedRequest.requester}</div>
              </div>

              <div className="detail-row">
                <div className="detail-label">Date & Time</div>
                <div className="detail-value">
                  {selectedRequest.date} {selectedRequest.time}
                </div>
              </div>

              <div className="detail-row">
                <div className="detail-label">Reason</div>
                <div className="detail-value">{selectedRequest.reason}</div>
              </div>

              {/* Only show replacements section if status is 'pending' */}
              {selectedRequest.status === "pending" && (
                <>
                  <h3 className="replacements-title">Available Student Assistants</h3>
                  <div className="replacements-list">
                    {availableReplacements[selectedRequest.id]?.map((rep, index) => (
                      <div key={index} className="replacement-item">
                        <div className="replacement-info">
                          <span className="name">{rep.name}</span>
                          <span className="status">{rep.status}</span>
                        </div>
                        <button
                          className="assign-btn"
                          onClick={() => handleAssign(rep.name)}
                        >
                          Assign
                        </button>
                      </div>
                    )) || <p>No replacements available.</p>}
                  </div>
                </>
              )}

              {/* Show Approve/Reject only for pending requests */}
              {selectedRequest.status === "pending" ? (
                <div className="modal-actions">
                  <button className="approve-btn" onClick={handleApprove}>
                    Approve
                  </button>
                  <button className="reject-btn" onClick={handleReject}>
                    Reject
                  </button>
                </div>
              ) : (
                // For approved requests — just show a simple close button
                <div className="modal-actions">
                  <button
                    className="close-modal-btn"
                    onClick={handleCloseModal}
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ViewShiftExchange;