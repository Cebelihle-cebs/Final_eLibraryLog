
// import React, { useState, useEffect } from "react";
// import { Trash2, Search, UserPlus, Mail, MapPin } from "lucide-react";
// import "../styles/AdminManageStudentAssistant.scss";

// const API_BASE_URL = "http://localhost:3100/api/v1/student-assistants";

// // ===== Auth helpers =====
// const getStoredToken = () =>
//   localStorage.getItem("token") ||
//   localStorage.getItem("accessToken") ||
//   localStorage.getItem("jwt") ||
//   localStorage.getItem("authToken");

// const getAuthHeaders = () => {
//   const token = getStoredToken();
//   return {
//     "Content-Type": "application/json",
//     ...(token ? { Authorization: `Bearer ${token}` } : {}),
//   };
// };

// // Dummy sendEmail 
// const sendEmail = (to, subject, body) => {
//   console.log("Sending email to:", to);
//   console.log("Subject:", subject);
//   console.log("Body:", body);
// };

// function AdminManageStudentAssistant() {
//   const [search, setSearch] = useState("");
//   const [assistants, setAssistants] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [status, setStatus] = useState("");

//   const [formData, setFormData] = useState({
//     name: "",
//     surname: "",
//     studentNumber: "",
//     studentEmail: "",
//     cellphone: "",
//     location: "",
//   });

//   const locations = ["iCenter", "Circular"];

  
//   // LOAD ASSISTANTS
  
//   const fetchAssistants = async () => {
//     try {
//       setLoading(true);
//       setStatus("");

//       const res = await fetch(`${API_BASE_URL}/displayAllStudentAssistants`, {
//         method: "GET",
//         headers: getAuthHeaders(),
//         credentials: "include",
//       });

//       if (!res.ok) {
//         let msg = `Failed to load student assistants (status ${res.status})`;
//         try {
//           const errData = await res.json();
//           if (errData && errData.message) msg = errData.message;
//         } catch {}
//         throw new Error(msg);
//       }

//       const data = await res.json();

//       let rawList = [];
//       if (Array.isArray(data)) rawList = data;
//       else if (Array.isArray(data.studentAssistants))
//         rawList = data.studentAssistants;
//       else if (Array.isArray(data.data)) rawList = data.data;

//       const mapped = rawList.map((a, idx) => {
//         const id = a.id || a.studAssi_id || a.studentAssistantId || idx + 1;

//         const name =
//           a.name ||
//           `${a.firstName || a.first_name || ""} ${
//             a.lastName || a.last_name || ""
//           }`.trim();

//         const email =
//           a.studentEmail || a.email || (a.user && a.user.email) || "";

//         const locationSource =
//           a.location || a.assignedLocation || a.preferredLocation;
//         let location = "Unknown";

//         if (typeof locationSource === "string") {
//           location = locationSource;
//         } else if (locationSource && typeof locationSource === "object") {
//           location =
//             locationSource.name ||
//             locationSource.location_name ||
//             "Unknown";
//         }

//         return { id, name, email, location };
//       });

//       setAssistants(mapped);
//     } catch (error) {
//       console.error("Error loading assistants:", error);
//       setStatus(`❌ ${error.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchAssistants();
//   }, []);

 
//   // FORM HANDLING
 
//   const handleInputChange = (e) => {
//     const { name, value } = e.target;

//     // Only allow numbers for studentNumber and cellphone
//     if (name === "studentNumber" && !/^\d*$/.test(value)) return;
//     if (name === "cellphone" && !/^\d*$/.test(value)) return;

//     // Automatically generate email when studentNumber changes
//     if (name === "studentNumber") {
//       const trimmedValue = value.trim();

//       setFormData((prev) => ({
//         ...prev,
//         studentNumber: trimmedValue,
//         studentEmail:
//           trimmedValue.length === 9
//             ? `${trimmedValue}@tut4life.ac.za`
//             : prev.studentEmail,
//       }));
//     } else {
//       setFormData((prev) => ({ ...prev, [name]: value }));
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setStatus("");

//     const { name, surname, studentNumber, studentEmail, cellphone, location } =
//       formData;

//     if (!name || !surname || !studentNumber || !studentEmail || !cellphone || !location) {
//       return setStatus("⚠️ Please fill in all fields.");
//     }

//     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentEmail)) {
//       return setStatus("⚠️ Please enter a valid email address.");
//     }

//     if (studentNumber.length !== 9) {
//       return setStatus("⚠️ Student number must contain exactly 9 digits.");
//     }

//     if (!/^\d{10}$/.test(cellphone)) {
//       return setStatus("⚠️ Cellphone must be exactly 10 digits.");
//     }

//     try {
//       setLoading(true);

//       const res = await fetch(`${API_BASE_URL}/addStudentAssistant`, {
//         method: "POST",
//         headers: getAuthHeaders(),
//         credentials: "include",
//         body: JSON.stringify({
//           name: `${name} ${surname}`,
//           email: studentEmail,
//           cellphone,
//           location,
//           studentNumber,
//         }),
//       });

//       if (!res.ok) {
//         let msg = "Failed to add student assistant";
//         try {
//           const errData = await res.json();
//           if (errData && errData.message) msg = errData.message;
//         } catch {}
//         throw new Error(msg);
//       }

//       setStatus("✅ Student assistant added successfully!");

//       sendEmail(
//         studentEmail,
//         "Welcome as a Student Assistant",
//         `Hello ${name},\n\nYou have been registered as a student assistant for the ${location} location.\n\nRegards,\nAdmin`
//       );

//       setFormData({
//         name: "",
//         surname: "",
//         studentNumber: "",
//         studentEmail: "",
//         cellphone: "",
//         location: "",
//       });

//       await fetchAssistants();
//     } catch (error) {
//       console.error("Error adding assistant:", error);
//       let msg = error.message || "Failed to add student assistant";
//       if (
//         msg.includes("Unique constraint failed") ||
//         msg.includes("user_email_key")
//       ) {
//         msg =
//           "A user with this email already exists. Please use a different email or update the existing assistant.";
//       }
//       setStatus(`❌ ${msg}`);
//     } finally {
//       setLoading(false);
//     }
//   };


//   // REMOVE ASSISTANT
  
//   const handleRemove = async (assistant) => {
//     if (
//       !window.confirm(
//         `Are you sure you want to remove ${assistant.name || assistant.email}?`
//       )
//     ) {
//       return;
//     }

//     try {
//       setLoading(true);
//       setStatus("");

//       const payload = JSON.stringify({ email: assistant.email });

//       await fetch(`${API_BASE_URL}/removeStudentAssitantByEmail`, {
//         method: "DELETE",
//         headers: getAuthHeaders(),
//         credentials: "include",
//         body: payload,
//       });

//       const res = await fetch(`${API_BASE_URL}/hardDeleteStudentAssistant`, {
//         method: "DELETE",
//         headers: getAuthHeaders(),
//         credentials: "include",
//         body: payload,
//       });

//       if (!res.ok) {
//         let msg = "Failed to remove student assistant";
//         try {
//           const errData = await res.json();
//           if (errData && errData.message) msg = errData.message;
//         } catch {}
//         throw new Error(msg);
//       }

//       setStatus("✅ Student assistant removed successfully!");
//       await fetchAssistants();
//     } catch (error) {
//       console.error("Error removing assistant:", error);
//       setStatus(`❌ ${error.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };


//   // SEARCH FILTER
  
//   const safeAssistants = Array.isArray(assistants) ? assistants : [];
//   const filteredAssistants = safeAssistants.filter((assistant) =>
//     (assistant.name || "").toLowerCase().includes(search.toLowerCase())
//   );

//   return (
//     <div className="manage-assistant-page">
//       <h2>Manage Student Assistants</h2>
//       <p>Add new assistants or manage existing ones</p>

//       {/* Add Form */}
//       <div className="form-container">
//         <h3>Add Student Assistant</h3>
//         <form onSubmit={handleSubmit}>
//           <div className="form-grid">
//             <div className="form-group">
//               <label>Name *</label>
//               <input
//                 type="text"
//                 name="name"
//                 value={formData.name}
//                 onChange={handleInputChange}
//                 placeholder="Enter name"
//                 required
//               />
//             </div>

//             <div className="form-group">
//               <label>Surname *</label>
//               <input
//                 type="text"
//                 name="surname"
//                 value={formData.surname}
//                 onChange={handleInputChange}
//                 placeholder="Enter surname"
//                 required
//               />
//             </div>

//             <div className="form-group">
//               <label>Student Number *</label>
//               <input
//                 type="text"
//                 name="studentNumber"
//                 value={formData.studentNumber}
//                 onChange={handleInputChange}
//                 placeholder="e.g. 202312345"
//                 maxLength={9}
//                 required
//               />
//             </div>

//             <div className="form-group">
//               <label>Student Email *</label>
//               <div className="input-with-icon">
//                 <Mail size={16} color="#6b7280" />
//                 <input
//                   type="email"
//                   name="studentEmail"
//                   value={formData.studentEmail}
//                   readOnly
//                   placeholder=" 223425676@tut4life.ac.za"
//                   required
//                 />
//               </div>
//             </div>

//             <div className="form-group">
//               <label>Cellphone *</label>
//               <input
//                 type="text"
//                 name="cellphone"
//                 value={formData.cellphone}
//                 onChange={handleInputChange}
//                 placeholder="e.g. 0812345678"
//                 maxLength={10}
//                 required
//               />
//             </div>

//             <div className="form-group">
//               <label>Location *</label>
//               <div className="input-with-icon circular">
//                 <MapPin size={16} color="#6b7280" />
//                 <select
//                   name="location"
//                   value={formData.location}
//                   onChange={handleInputChange}
//                   required
//                   style={{ textAlign: "center", borderRadius: "9999px" }}
//                 >
//                   <option value="">Select location</option>
//                   {locations.map((loc, idx) => (
//                     <option key={idx} value={loc}>
//                       {loc}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>
//           </div>

//           <button type="submit" className="submit-btn" disabled={loading}>
//             <UserPlus size={18} />{" "}
//             {loading ? "Saving..." : "Add Student Assistant"}
//           </button>
//         </form>
//       </div>

//       {status && (
//         <p
//           className={`status-message ${
//             status.startsWith("✅") ? "success" : "error"
//           }`}
//         >
//           {status}
//         </p>
//       )}

//       {/* Manage Section */}
//       <div className="search-bar">
//         <Search className="icon" />
//         <input
//           type="text"
//           placeholder="Search by name..."
//           value={search}
//           onChange={(e) => setSearch(e.target.value)}
//         />
//       </div>

//       <table className="assistant-table">
//         <thead>
//           <tr>
//             <th>#</th>
//             <th>Name</th>
//             <th>Email</th>
//             <th>Location</th>
//             <th>Action</th>
//           </tr>
//         </thead>
//         <tbody>
//           {loading && safeAssistants.length === 0 ? (
//             <tr>
//               <td colSpan="5" className="no-data">
//                 Loading student assistants...
//               </td>
//             </tr>
//           ) : filteredAssistants.length > 0 ? (
//             filteredAssistants.map((assistant, index) => (
//               <tr key={assistant.id || index}>
//                 <td>{index + 1}</td>
//                 <td>{assistant.name}</td>
//                 <td>{assistant.email}</td>
//                 <td>{assistant.location}</td>
//                 <td>
//                   <button
//                     className="remove-btn"
//                     onClick={() => handleRemove(assistant)}
//                     disabled={loading}
//                   >
//                     <Trash2 size={18} /> Remove
//                   </button>
//                 </td>
//               </tr>
//             ))
//           ) : (
//             <tr>
//               <td colSpan="5" className="no-data">
//                 No assistants found.
//               </td>
//             </tr>
//           )}
//         </tbody>
//       </table>
//     </div>
//   );
// }

// export default AdminManageStudentAssistant;
















// src/pages/AdminManageStudentAssistant.jsx
import React, { useState, useEffect } from "react";
import { Trash2, Search, UserPlus, Mail, MapPin } from "lucide-react";
import "../styles/AdminManageStudentAssistant.scss";

const API_BASE_URL = "http://localhost:3100/api/v1/student-assistants";
const LOCATION_API_BASE = "http://localhost:3100/api/v1/location"; // 👈 NEW

// ===== Auth helpers =====
const getStoredToken = () =>
  localStorage.getItem("token") ||
  localStorage.getItem("accessToken") ||
  localStorage.getItem("jwt") ||
  localStorage.getItem("authToken");

const getAuthHeaders = () => {
  const token = getStoredToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

// Dummy sendEmail
const sendEmail = (to, subject, body) => {
  console.log("Sending email to:", to);
  console.log("Subject:", subject);
  console.log("Body:", body);
};

function AdminManageStudentAssistant() {
  const [search, setSearch] = useState("");
  const [assistants, setAssistants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    surname: "",
    studentNumber: "",
    studentEmail: "",
    cellphone: "",
    location: "",
  });

  // 👇 locations now come from the DB instead of a hard-coded array
  const [locations, setLocations] = useState([]);

  // ===== LOAD LOCATIONS FROM BACKEND =====
  const fetchLocations = async () => {
    try {
      const res = await fetch(LOCATION_API_BASE, {
        method: "GET",
        headers: getAuthHeaders(),
        credentials: "include",
      });

      if (!res.ok) {
        console.warn(
          "[AdminManageStudentAssistant] Failed to load locations, status:",
          res.status
        );
        return;
      }

      const json = await res.json();
      const list = Array.isArray(json.data) ? json.data : [];

      // We keep only the display name string for the dropdown
      const mapped = list
        .map((loc) => loc.name || loc.location_name || "")
        .filter((n) => n && n.trim().length > 0);

      setLocations(mapped);
    } catch (err) {
      console.error("[AdminManageStudentAssistant] loadLocations error:", err);
    }
  };

  // ===== LOAD ASSISTANTS =====
  const fetchAssistants = async () => {
    try {
      setLoading(true);
      setStatus("");

      const res = await fetch(`${API_BASE_URL}/displayAllStudentAssistants`, {
        method: "GET",
        headers: getAuthHeaders(),
        credentials: "include",
      });

      if (!res.ok) {
        let msg = `Failed to load student assistants (status ${res.status})`;
        try {
          const errData = await res.json();
          if (errData && errData.message) msg = errData.message;
        } catch {}
        throw new Error(msg);
      }

      const data = await res.json();

      let rawList = [];
      if (Array.isArray(data)) rawList = data;
      else if (Array.isArray(data.studentAssistants))
        rawList = data.studentAssistants;
      else if (Array.isArray(data.data)) rawList = data.data;

      const mapped = rawList.map((a, idx) => {
        const id = a.id || a.studAssi_id || a.studentAssistantId || idx + 1;

        const name =
          a.name ||
          `${a.firstName || a.first_name || ""} ${
            a.lastName || a.last_name || ""
          }`.trim();

        const email =
          a.studentEmail || a.email || (a.user && a.user.email) || "";

        const locationSource =
          a.location || a.assignedLocation || a.preferredLocation;
        let location = "Unknown";

        if (typeof locationSource === "string") {
          location = locationSource;
        } else if (locationSource && typeof locationSource === "object") {
          location =
            locationSource.name ||
            locationSource.location_name ||
            "Unknown";
        }

        return { id, name, email, location };
      });

      setAssistants(mapped);
    } catch (error) {
      console.error("Error loading assistants:", error);
      setStatus(`❌ ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssistants();
    fetchLocations(); // 👈 also load locations on mount
  }, []);

  // ===== FORM HANDLING =====
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // Only allow numbers for studentNumber and cellphone
    if (name === "studentNumber" && !/^\d*$/.test(value)) return;
    if (name === "cellphone" && !/^\d*$/.test(value)) return;

    // Automatically generate email when studentNumber changes
    if (name === "studentNumber") {
      const trimmedValue = value.trim();

      setFormData((prev) => ({
        ...prev,
        studentNumber: trimmedValue,
        studentEmail:
          trimmedValue.length === 9
            ? `${trimmedValue}@tut4life.ac.za`
            : prev.studentEmail,
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("");

    const { name, surname, studentNumber, studentEmail, cellphone, location } =
      formData;

    if (
      !name ||
      !surname ||
      !studentNumber ||
      !studentEmail ||
      !cellphone ||
      !location
    ) {
      return setStatus("⚠️ Please fill in all fields.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentEmail)) {
      return setStatus("⚠️ Please enter a valid email address.");
    }

    if (studentNumber.length !== 9) {
      return setStatus("⚠️ Student number must contain exactly 9 digits.");
    }

    if (!/^\d{10}$/.test(cellphone)) {
      return setStatus("⚠️ Cellphone must be exactly 10 digits.");
    }

    try {
      setLoading(true);

      const res = await fetch(`${API_BASE_URL}/addStudentAssistant`, {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({
          name: `${name} ${surname}`,
          email: studentEmail,
          cellphone,
          location, // still sending the location NAME, just now from DB
          studentNumber,
        }),
      });

      if (!res.ok) {
        let msg = "Failed to add student assistant";
        try {
          const errData = await res.json();
          if (errData && errData.message) msg = errData.message;
        } catch {}
        throw new Error(msg);
      }

      setStatus("✅ Student assistant added successfully!");

      sendEmail(
        studentEmail,
        "Welcome as a Student Assistant",
        `Hello ${name},\n\nYou have been registered as a student assistant for the ${location} location.\n\nRegards,\nAdmin`
      );

      setFormData({
        name: "",
        surname: "",
        studentNumber: "",
        studentEmail: "",
        cellphone: "",
        location: "",
      });

      await fetchAssistants();
    } catch (error) {
      console.error("Error adding assistant:", error);
      let msg = error.message || "Failed to add student assistant";
      if (
        msg.includes("Unique constraint failed") ||
        msg.includes("user_email_key")
      ) {
        msg =
          "A user with this email already exists. Please use a different email or update the existing assistant.";
      }
      setStatus(`❌ ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  // ===== REMOVE ASSISTANT =====
  const handleRemove = async (assistant) => {
    if (
      !window.confirm(
        `Are you sure you want to remove ${assistant.name || assistant.email}?`
      )
    ) {
      return;
    }

    try {
      setLoading(true);
      setStatus("");

      const payload = JSON.stringify({ email: assistant.email });

      await fetch(`${API_BASE_URL}/removeStudentAssitantByEmail`, {
        method: "DELETE",
        headers: getAuthHeaders(),
        credentials: "include",
        body: payload,
      });

      const res = await fetch(`${API_BASE_URL}/hardDeleteStudentAssistant`, {
        method: "DELETE",
        headers: getAuthHeaders(),
        credentials: "include",
        body: payload,
      });

      if (!res.ok) {
        let msg = "Failed to remove student assistant";
        try {
          const errData = await res.json();
          if (errData && errData.message) msg = errData.message;
        } catch {}
        throw new Error(msg);
      }

      setStatus("✅ Student assistant removed successfully!");
      await fetchAssistants();
    } catch (error) {
      console.error("Error removing assistant:", error);
      setStatus(`❌ ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // ===== SEARCH FILTER =====
  const safeAssistants = Array.isArray(assistants) ? assistants : [];
  const filteredAssistants = safeAssistants.filter((assistant) =>
    (assistant.name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="manage-assistant-page">
      <h2>Manage Student Assistants</h2>
      <p>Add new assistants or manage existing ones</p>

      {/* Add Form */}
      <div className="form-container">
        <h3>Add Student Assistant</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter name"
                required
              />
            </div>

            <div className="form-group">
              <label>Surname *</label>
              <input
                type="text"
                name="surname"
                value={formData.surname}
                onChange={handleInputChange}
                placeholder="Enter surname"
                required
              />
            </div>

            <div className="form-group">
              <label>Student Number *</label>
              <input
                type="text"
                name="studentNumber"
                value={formData.studentNumber}
                onChange={handleInputChange}
                placeholder="e.g. 202312345"
                maxLength={9}
                required
              />
            </div>

            <div className="form-group">
              <label>Student Email *</label>
              <div className="input-with-icon">
                <Mail size={16} color="#6b7280" />
                <input
                  type="email"
                  name="studentEmail"
                  value={formData.studentEmail}
                  readOnly
                  placeholder=" 223425676@tut4life.ac.za"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Cellphone *</label>
              <input
                type="text"
                name="cellphone"
                value={formData.cellphone}
                onChange={handleInputChange}
                placeholder="e.g. 0812345678"
                maxLength={10}
                required
              />
            </div>

            <div className="form-group">
              <label>Location *</label>
              <div className="input-with-icon circular">
                <MapPin size={16} color="#6b7280" />
                <select
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  required
                  style={{ textAlign: "center", borderRadius: "9999px" }}
                >
                  <option value="">Select location</option>
                  {locations.map((loc, idx) => (
                    <option key={idx} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            <UserPlus size={18} />{" "}
            {loading ? "Saving..." : "Add Student Assistant"}
          </button>
        </form>
      </div>

      {status && (
        <p
          className={`status-message ${
            status.startsWith("✅") ? "success" : "error"
          }`}
        >
          {status}
        </p>
      )}

      {/* Manage Section */}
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
            <th>Location</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {loading && safeAssistants.length === 0 ? (
            <tr>
              <td colSpan="5" className="no-data">
                Loading student assistants...
              </td>
            </tr>
          ) : filteredAssistants.length > 0 ? (
            filteredAssistants.map((assistant, index) => (
              <tr key={assistant.id || index}>
                <td>{index + 1}</td>
                <td>{assistant.name}</td>
                <td>{assistant.email}</td>
                <td>{assistant.location}</td>
                <td>
                  <button
                    className="remove-btn"
                    onClick={() => handleRemove(assistant)}
                    disabled={loading}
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
