import React, { useState } from "react";
import { Trash2, Search } from "lucide-react";
import "../styles/AdminManageStudentAssistant.scss";

function AdminManageStudentAssistant() {
  const [search, setSearch] = useState("");
  const [assistants, setAssistants] = useState([
    { id: 1, name: "Nomusa Dlamini", email: "nomusa@tut.ac.za", department: "IT" },
    { id: 2, name: "Thabo Nkosi", email: "thabo@tut.ac.za", department: "Library" },
    { id: 3, name: "Zanele Mthethwa", email: "zanele@tut.ac.za", department: "Finance" },
  ]);  

  // Filter based on search
  const filteredAssistants = assistants.filter((assistant) =>
    assistant.name.toLowerCase().includes(search.toLowerCase())
  );

  // Remove student assistant
  const handleRemove = (id) => {
    if (window.confirm("Are you sure you want to remove this assistant?")) {
      setAssistants(assistants.filter((assistant) => assistant.id !== id));
    }
  };

  return (
    <div className="manage-assistant-page">
      <h2>Manage Student Assistants</h2>

      <div className="search-bar">
        <Search className="icon" />
        <input
          type="text"
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <table className="assistant-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Email</th>
            <th>Department</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredAssistants.length > 0 ? (
            filteredAssistants.map((assistant, index) => (
              <tr key={assistant.id}>
                <td>{index + 1}</td>
                <td>{assistant.name}</td>
                <td>{assistant.email}</td>
                <td>{assistant.department}</td>
                <td>
                  <button
                    className="remove-btn"
                    onClick={() => handleRemove(assistant.id)}
                  >
                    <Trash2 size={18} /> Remove
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" className="no-data">
                No assistants found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default AdminManageStudentAssistant;
