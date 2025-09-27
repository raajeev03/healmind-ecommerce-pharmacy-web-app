import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// import "../styles/dashboardP.css";
// import "../styles/style.css";
import "@fortawesome/fontawesome-free/css/all.min.css";

const DoctorDashboard = () => {
  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return navigate("/login");
    const parsed = JSON.parse(stored);
    if (parsed.role !== "doctors") return navigate("/login");
    setUser(parsed);
  }, [navigate]);

  useEffect(() => {
    if (user) {
      fetch(`http://localhost:3000/appointments/doctor/${user.id}`)
        .then((res) => res.json())
        .then((data) => setAppointments(data));
    }
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  const updateStatus = (id, newStatus) => {
    fetch(`http://localhost:3000/appointments/${id}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    })
      .then((res) => res.text())
      .then(() => {
        const updated = appointments.map((a) =>
          a.id === id ? { ...a, status: newStatus } : a
        );
        setAppointments(updated);
      })
      .catch(() => alert("Failed to update appointment status"));
  };

  if (!user) return null;

  return (
    <div>
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          <i className="fas fa-heartbeat logo-icon"></i>
          <span>Healmind</span>
        </div>
        <ul className="nav-links">
          <li className="active">Appointments</li>
        </ul>
        <div className="nav-actions">
          <span className="user-name">
            Hi, Dr.{" "}
            {
              (user.fullName || user.full_name || user.name || "User").split(
                " "
              )[0]
            }
          </span>
          <button className="logout-btn" onClick={handleLogout}>
            <i className="fas fa-user"></i> Logout
          </button>
          <img
            src={
              user.profileImage || "https://i.ibb.co/0jqHpnp/default-avatar.png"
            }
            alt="avatar"
            className="avatar"
            onClick={() => navigate("/profile")}
          />
        </div>
      </nav>

      {/* Appointments Table */}
      <div className="dashboard-container">
        <h2>🗓️ Your Appointments</h2>
        {appointments.length === 0 ? (
          <p>No appointments assigned yet.</p>
        ) : (
          <table className="medicine-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Specialization</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.id}>
                  <td>{a.patient_name}</td>
                  <td>{a.specialization}</td>
                  <td>{a.appointment_date}</td>
                  <td>{a.appointment_time}</td>
                  <td>{a.status}</td>
                  <td>
                    {a.status === "Pending" && (
                      <>
                        <button
                          onClick={() => updateStatus(a.id, "Accepted")}
                          style={{
                            backgroundColor: "#27ae60",
                            color: "#fff",
                            marginRight: "5px",
                            border: "none",
                            padding: "5px 10px",
                            borderRadius: "4px",
                            cursor: "pointer",
                          }}
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => updateStatus(a.id, "Rejected")}
                          style={{
                            backgroundColor: "#e74c3c",
                            color: "#fff",
                            border: "none",
                            padding: "5px 10px",
                            borderRadius: "4px",
                            cursor: "pointer",
                          }}
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {a.status === "Accepted" && (
                      <>
                        <button
                          onClick={() => updateStatus(a.id, "Completed")}
                          style={{
                            backgroundColor: "#2980b9",
                            color: "#fff",
                            border: "none",
                            padding: "5px 10px",
                            borderRadius: "4px",
                            cursor: "pointer",
                            marginRight: "5px",
                          }}
                        >
                          Complete
                        </button>
                        <button
                          onClick={() => navigate(`/chat/${a.id}`)}
                          style={{
                            backgroundColor: "#2ecc71",
                            color: "#fff",
                            border: "none",
                            padding: "5px 10px",
                            borderRadius: "4px",
                            cursor: "pointer",
                            marginRight: "5px",
                          }}
                        >
                          Chat
                        </button>
                        <button
                          onClick={() => navigate(`/audio-call/${a.id}`)}
                          style={{
                            backgroundColor: "#f39c12",
                            color: "#fff",
                            border: "none",
                            padding: "5px 10px",
                            borderRadius: "4px",
                            cursor: "pointer",
                            marginRight: "5px",
                          }}
                        >
                          Audio
                        </button>
                        <button
                          onClick={() => navigate(`/video-call/${a.id}`)}
                          style={{
                            backgroundColor: "#9b59b6",
                            color: "#fff",
                            border: "none",
                            padding: "5px 10px",
                            borderRadius: "4px",
                            cursor: "pointer",
                          }}
                        >
                          Video
                        </button>
                      </>
                    )}

                    {(a.status === "Rejected" || a.status === "Completed") && (
                      <span>-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <style>{`
        .avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          margin-left: 15px;
          cursor: pointer;
          object-fit: cover;
          border: 2px solid #fff;
        }
      `}</style>
    </div>
  );
};

export default DoctorDashboard;
