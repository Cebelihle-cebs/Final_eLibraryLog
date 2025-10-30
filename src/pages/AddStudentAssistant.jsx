// import React, { useState } from "react";
// import { UserPlus, Mail, MapPin } from "lucide-react";
// import "../styles/AddStudentAssistant.scss";

// // Dummy sendEmail function (replace with real API or service)
// const sendEmail = (to, subject, body) => {
//   console.log("Sending email to:", to);
//   console.log("Subject:", subject);
//   console.log("Body:", body);
//   // Implement actual email logic here using EmailJS, Nodemailer, or Firebase Function
// };

// function AddStudentAssistant() {
//   const [formData, setFormData] = useState({
//     name: "",
//     surname: "",
//     studentNumber: "",
//     studentEmail: "",
//     location: "",
//   });

//   const [status, setStatus] = useState("");

//   const locations = ["Library", "Computer Lab", "Lecture Hall", "Cafeteria"];

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;

//     if (name === "studentNumber" && !/^\d*$/.test(value)) return;

//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();

//     const { name, surname, studentNumber, studentEmail, location } = formData;

//     if (!name || !surname || !studentNumber || !studentEmail || !location) {
//       return setStatus("⚠️ Please fill in all fields.");
//     }

//     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentEmail)) {
//       return setStatus("⚠️ Please enter a valid email address.");
//     }

//     if (studentNumber.length !== 9) {
//       return setStatus("⚠️ Student number must contain exactly 9 digits.");
//     }

//     setTimeout(() => {
//       setStatus("✅ Student assistant added successfully!");
      
//       // ✅ Send email notification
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
//         location: "",
//       });
//     }, 500);
//   };

//   return (
//     <div className="add-student-assistant-page">
//       <h1>Add Student Assistant</h1>
//       <p>Register a new student assistant to the system</p>

//       <div className="form-container">
//         <h2>Personal Details</h2>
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
//           </div>

//           <h2>Student Information</h2>
//           <div className="form-grid">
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
//                   onChange={handleInputChange}
//                   placeholder="student@university.edu"
//                   required
//                 />
//               </div>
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

//           <button type="submit" className="submit-btn">
//             <UserPlus size={18} /> Add Student Assistant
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
//     </div>
//   );
// }

// export default AddStudentAssistant;























import React, { useState } from "react";
import { UserPlus, Mail, MapPin } from "lucide-react";
import "../styles/AddStudentAssistant.scss";

// Dummy sendEmail function (replace with real API or service)
const sendEmail = (to, subject, body) => {
  console.log("Sending email to:", to);
  console.log("Subject:", subject);
  console.log("Body:", body);
  // Implement actual email logic here using EmailJS, Nodemailer, or Firebase Function
};

function AddStudentAssistant() {
  const [formData, setFormData] = useState({
    name: "",
    surname: "",
    studentNumber: "",
    studentEmail: "",
    campus: "",
    location: "",
  });

  const [status, setStatus] = useState("");

  const campuses = ["Polokwane", "eMalahleni"];
  const locations = ["Library", "Computer Lab", "Lecture Hall", "Cafeteria"];

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "studentNumber" && !/^\d*$/.test(value)) return;

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const { name, surname, studentNumber, studentEmail, campus, location } =
      formData;

    if (
      !name ||
      !surname ||
      !studentNumber ||
      !studentEmail ||
      !campus ||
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

    setTimeout(() => {
      setStatus("✅ Student assistant added successfully!");

      // ✅ Send email notification
      sendEmail(
        studentEmail,
        "Welcome as a Student Assistant",
        `Hello ${name},\n\nYou have been registered as a student assistant for the ${location} at the ${campus} campus.\n\nRegards,\nAdmin`
      );

      // Reset form
      setFormData({
        name: "",
        surname: "",
        studentNumber: "",
        studentEmail: "",
        campus: "",
        location: "",
      });
    }, 500);
  };

  return (
    <div className="add-student-assistant-page">
      <h1>Add Student Assistant</h1>
      <p>Register a new student assistant to the system</p>

      <div className="form-container">
        <h2>Personal Details</h2>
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
          </div>

          <h2>Student Information</h2>
          <div className="form-grid">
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
                  onChange={handleInputChange}
                  placeholder="student@university.edu"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Campus *</label>
              <div className="input-with-icon circular">
                <MapPin size={16} color="#6b7280" />
                <select
                  name="campus"
                  value={formData.campus}
                  onChange={handleInputChange}
                  required
                  style={{ textAlign: "center", borderRadius: "9999px" }}
                >
                  <option value="">Select campus</option>
                  {campuses.map((campus, idx) => (
                    <option key={idx} value={campus}>
                      {campus}
                    </option>
                  ))}
                </select>
              </div>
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

          <button type="submit" className="submit-btn">
            <UserPlus size={18} /> Add Student Assistant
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
    </div>
  );
}

export default AddStudentAssistant;
