import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Modal from "react-modal";
import "../styles/dashboardP.css";

import "@fortawesome/fontawesome-free/css/all.min.css";

Modal.setAppElement("#root");

const PatientDashboard = () => {
  const [user, setUser] = useState(null);
  const [medicines, setMedicines] = useState([]);
  const [orders, setOrders] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [doctorList, setDoctorList] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);

  const [appointment, setAppointment] = useState({
    specialization: "",
    doctor_id: "",
    date: "",
    time: "",
  });

  const [activeTab, setActiveTab] = useState("medicines");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const navigate = useNavigate();

  // On component mount, check user login from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) {
      navigate("/login");
    } else {
      const parsed = JSON.parse(stored);
      setUser(parsed);
      updateCartCount();
    }
  }, [navigate]);

  // Fetch medicines once
  useEffect(() => {
    fetch("http://localhost:3000/medicines")
      .then((res) => res.json())
      .then((data) => setMedicines(data))
      .catch((err) => console.error("Failed to load medicines", err));
  }, []);

  // Fetch orders or appointments depending on active tab and user
  useEffect(() => {
    if (!user) return;

    if (activeTab === "orders") {
      fetch(`http://localhost:3000/orders/patient/${user.id}`)
        .then((res) => res.json())
        .then((data) => setOrders(data))
        .catch(() => setOrders([]));
    }

    if (activeTab === "consult") {
      fetch(`http://localhost:3000/appointments/patient/${user.id}`)
        .then((res) => res.json())
        .then((data) => setAppointments(data))
        .catch(() => setAppointments([]));
    }
  }, [user, activeTab]);

  // Update cart count from localStorage
  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    setCartCount(cart.length);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Generate categories dynamically from medicines
  const categories = ["All", ...new Set(medicines.map((m) => m.category))];

  // Filter medicines by category and search query
  const filteredMedicines = medicines.filter((m) => {
    const matchCat =
      selectedCategory === "All" || m.category === selectedCategory;
    const matchSearch = m.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  // Add medicine to cart, avoiding duplicates
  const addToCart = (med) => {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const exists = cart.find((item) => item.id === med.id);
    if (exists) return alert("Item already in cart.");
    cart.push({ ...med, cartQty: 1 });
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    alert("Added to cart!");
  };

  // When specialization changes, reset doctor and slots and fetch doctor list
  const handleSpecializationChange = (spec) => {
    setAppointment({ specialization: spec, doctor_id: "", date: "", time: "" });
    setSelectedDoctor(null);
    setAvailableSlots([]);
    if (!spec) return setDoctorList([]);
    fetch(
      `http://localhost:3000/doctors/specialization/${encodeURIComponent(spec)}`
    )
      .then((res) => res.json())
      .then((data) => setDoctorList(data))
      .catch(() => setDoctorList([]));
  };

  // When doctor changes, fetch doctor info and possibly slots
  const handleDoctorSelect = (id) => {
    setAppointment((prev) => ({ ...prev, doctor_id: id, time: "" }));
    if (!id) {
      setSelectedDoctor(null);
      setAvailableSlots([]);
      return;
    }

    fetch(`http://localhost:3000/doctor/${id}`)
      .then((res) => res.json())
      .then((doc) => setSelectedDoctor(doc))
      .catch(() => setSelectedDoctor(null));

    if (appointment.date) {
      fetchAvailableSlots(id, appointment.date);
    } else {
      setAvailableSlots([]);
    }
  };

  // When date changes, update appointment and fetch slots if doctor selected
  const handleDateChange = (date) => {
    setAppointment((prev) => ({ ...prev, date, time: "" }));
    if (appointment.doctor_id) {
      fetchAvailableSlots(appointment.doctor_id, date);
    } else {
      setAvailableSlots([]);
    }
  };

  // Fetch available appointment slots from backend
  const fetchAvailableSlots = (doctorId, date) => {
    fetch(`http://localhost:3000/available-slots/${doctorId}/${date}`)
      .then((res) => res.json())
      .then((data) => setAvailableSlots(data.available || []))
      .catch(() => setAvailableSlots([]));
  };

  // Book appointment API call
  const bookAppointment = () => {
    const { specialization, doctor_id, date, time } = appointment;
    if (!specialization || !doctor_id || !date || !time) {
      return alert("Please fill all fields.");
    }

    fetch("http://localhost:3000/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patient_id: user.id,
        doctor_id,
        specialization,
        appointment_date: date,
        appointment_time: time,
      }),
    })
      .then((res) => {
        if (res.status === 409) throw new Error("Slot already booked");
        if (!res.ok) throw new Error("Failed to book appointment");
        return res.text();
      })
      .then(() => {
        alert("Appointment booked!");
        setAppointment({
          specialization: "",
          doctor_id: "",
          date: "",
          time: "",
        });
        setDoctorList([]);
        setSelectedDoctor(null);
        setAvailableSlots([]);
        setActiveTab("consult");
      })
      .catch((err) => alert(err.message));
  };

  // Cancel appointment API call
  const cancelAppointment = (id) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?"))
      return;

    fetch(`http://localhost:3000/appointments/${id}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Cancelled" }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to cancel appointment");
        return res.text();
      })
      .then(() => {
        alert("Appointment cancelled");
        // Refresh appointment list
        fetch(`http://localhost:3000/appointments/patient/${user.id}`)
          .then((res) => res.json())
          .then((data) => setAppointments(data));
      })
      .catch(() => alert("Failed to cancel appointment"));
  };

  const openModal = (med) => {
    setSelectedMedicine(med);
    setModalOpen(true);
  };

  const closeModal = () => {
    setSelectedMedicine(null);
    setModalOpen(false);
  };

  return user ? (
    <div>
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          <i className="fas fa-heartbeat logo-icon"></i>
          <span>Healmind</span>
        </div>
        <ul className="nav-links1">
          <li
            className={activeTab === "medicines" ? "active" : ""}
            onClick={() => setActiveTab("medicines")}
          >
            Medicines
          </li>
          <li>
            <a href="/lab-tests">Lab Tests</a>
          </li>
          <li
            className={activeTab === "consult" ? "active" : ""}
            onClick={() => setActiveTab("consult")}
          >
            Consult a Doctor
          </li>
          <li
            className={activeTab === "orders" ? "active" : ""}
            onClick={() => setActiveTab("orders")}
          >
            Your Orders
          </li>
        </ul>
        <div className="nav-actions">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <span className="user-name">
            Hi,{" "}
            {
              (user.fullName || user.full_name || user.name || "User").split(
                " "
              )[0]
            }
          </span>
          <div className="logout-btn" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt" /> Logout
          </div>
          <a href="/cart" className="cart-btn">
            <i className="fas fa-shopping-cart" />
            <span className="cart-count">{cartCount}</span>
          </a>
          <img
            src={
              user?.profileImage ||
              "https://i.ibb.co/0jqHpnp/default-avatar.png"
            }
            alt="avatar"
            className="avatar"
            onClick={() => navigate("/profile")}
          />
        </div>
      </nav>

      {/* Main Section */}
      <div className="dashboard-container">
        {activeTab === "medicines" && (
          <>
            <h2>💊 Browse Medicines</h2>
            <div className="filters">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={selectedCategory === cat ? "active-filter" : ""}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="medicine-grid">
              {filteredMedicines.map((med) => (
                <div key={med.id} className="medicine-card">
                  <img src={med.image_url} alt={med.name} />
                  <h4>{med.name}</h4>
                  <p>Category: {med.category}</p>
                  <p>₹{med.price}</p>
                  <button onClick={() => addToCart(med)}>Add to Cart</button>
                  <button
                    onClick={() => openModal(med)}
                    style={{ marginLeft: "0px" }}
                  >
                    Details
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        <Modal
          isOpen={modalOpen}
          onRequestClose={closeModal}
          contentLabel="Medicine Details"
          style={{
            content: {
              maxWidth: "500px",
              margin: "auto",
              padding: "0",
              borderRadius: "15px",
              border: "none",
              inset: "20px",
            },
            overlay: {
              backgroundColor: "rgba(0, 0, 0, 0.6)",
              zIndex: 2000,
            },
          }}
        >
          {selectedMedicine && (
            <div className="modal-container">
              <div className="modal-header">
                <div>
                  <h1>{selectedMedicine.name}</h1>
                  <div className="brand-name">
                    {selectedMedicine.brand || "Brand Name"}
                  </div>
                </div>
                <div className="close-btn" onClick={closeModal}>
                  <i className="fas fa-times"></i>
                </div>
              </div>

              <div className="modal-body">
                <div className="price-section">
                  <div className="price-range">
                    ₹{selectedMedicine.price} <span>(per unit)</span>
                  </div>
                </div>

                <div className="product-variant">
                  <h3 className="variant-name">{selectedMedicine.name}</h3>
                  <div className="pricing">
                    <div className="current-price">
                      ₹{selectedMedicine.price}
                    </div>
                    {selectedMedicine.mrp && (
                      <>
                        <div className="original-price">
                          MRP ₹{selectedMedicine.mrp}
                        </div>
                        <div className="discount">
                          {Math.round(
                            ((selectedMedicine.mrp - selectedMedicine.price) /
                              selectedMedicine.mrp) *
                              100
                          )}
                          % OFF
                        </div>
                      </>
                    )}
                  </div>
                  <button
                    className="add-to-cart-btn"
                    onClick={() => addToCart(selectedMedicine)}
                  >
                    <i className="fas fa-shopping-cart"></i> Add To Cart
                  </button>
                </div>

                <h3 className="section-title">Product Description</h3>
                <p className="description">
                  {selectedMedicine.description || "N/A"}
                </p>

                {selectedMedicine.highlights && (
                  <div className="highlight">{selectedMedicine.highlights}</div>
                )}

                <h3 className="section-title">Ingredients</h3>
                <ul className="ingredients-list">
                  {(selectedMedicine.ingredients || "")
                    .split(",")
                    .map((item, index) => (
                      <li key={index}>
                        <div className="ingredient-name">{item.trim()}</div>
                        <div className="ingredient-desc">
                          Details about {item.trim()}
                        </div>
                      </li>
                    ))}
                </ul>

                <h3 className="section-title">Key Uses</h3>
                <div className="key-uses">
                  {(selectedMedicine.uses || "")
                    .split(",")
                    .map((use, index) => (
                      <div className="use-card" key={index}>
                        <div className="use-title">
                          <i className="fas fa-check-circle"></i> {use.trim()}
                        </div>
                        <p className="use-desc">
                          Helpful for {use.trim().toLowerCase()}.
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
        </Modal>
        {activeTab === "consult" && (
          <>
            <h2>🩺 Book an Appointment</h2>
            <div className="form-row">
              <select
                value={appointment.specialization}
                onChange={(e) => handleSpecializationChange(e.target.value)}
              >
                <option value="">-- Select Specialization --</option>
                {[
                  "General Physician",
                  "Cardiologist",
                  "Dermatologist",
                  "Pediatrician",
                  "Orthopedic",
                  "Gynecologist",
                  "ENT Specialist",
                  "Neurologist",
                  "Psychiatrist",
                  "Dentist",
                ].map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>

              {appointment.specialization && (
                <select
                  value={appointment.doctor_id}
                  onChange={(e) => handleDoctorSelect(e.target.value)}
                >
                  <option value="">-- Select Doctor --</option>
                  {doctorList.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.full_name}
                    </option>
                  ))}
                </select>
              )}

              <input
                type="date"
                value={appointment.date}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => handleDateChange(e.target.value)}
              />
            </div>

            {availableSlots.length > 0 && (
              <div className="slots">
                <p>
                  <strong>Available Time Slots:</strong>
                </p>
                {availableSlots.map((slot) => (
                  <button
                    key={slot}
                    onClick={() =>
                      setAppointment((prev) => ({ ...prev, time: slot }))
                    }
                    className={appointment.time === slot ? "active-filter" : ""}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}

            {selectedDoctor && (
              <div className="doctor-profile">
                <h4>👨‍⚕️ Doctor Info</h4>
                <p>
                  <strong>Name:</strong> {selectedDoctor.full_name}
                </p>
                <p>
                  <strong>Email:</strong> {selectedDoctor.email}
                </p>
                <p>
                  <strong>Phone:</strong> {selectedDoctor.phone}
                </p>
                <p>
                  <strong>Specialization:</strong>{" "}
                  {selectedDoctor.specialization}
                </p>
              </div>
            )}

            <button onClick={bookAppointment} style={{ marginTop: "1rem" }}>
              Book Appointment
            </button>

            <h3>📋 Your Appointments</h3>
            {appointments.length === 0 ? (
              <p>No appointments booked yet.</p>
            ) : (
              <table className="medicine-table">
                <thead>
                  <tr>
                    <th>Doctor</th>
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
                      <td>{a.doctor_name}</td>
                      <td>{a.specialization}</td>
                      <td>{a.appointment_date}</td>
                      <td>{a.appointment_time}</td>
                      <td>{a.status}</td>
                      <td>
                        {a.status === "Accepted" ? (
                          <>
                            <button
                              onClick={() => cancelAppointment(a.id)}
                              style={{
                                backgroundColor: "#e74c3c",
                                color: "#fff",
                                border: "none",
                                padding: "5px 10px",
                                borderRadius: "4px",
                                cursor: "pointer",
                                marginRight: "5px",
                              }}
                            >
                              Cancel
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
                        ) : ["Pending", "Booked"].includes(a.status) ? (
                          <button
                            onClick={() => cancelAppointment(a.id)}
                            style={{
                              backgroundColor: "#e74c3c",
                              color: "#fff",
                              border: "none",
                              padding: "5px 10px",
                              borderRadius: "4px",
                              cursor: "pointer",
                            }}
                          >
                            Cancel
                          </button>
                        ) : (
                          "-"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}

        {activeTab === "orders" && (
          <>
            <h2>📦 Your Orders</h2>
            {orders.length === 0 ? (
              <p>No orders found.</p>
            ) : (
              <table className="medicine-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Medicine</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>
                        <img
                          src={o.image_url}
                          height="40"
                          alt={o.medicine_name}
                        />
                      </td>
                      <td>{o.medicine_name}</td>
                      <td>{o.quantity}</td>
                      <td>₹{o.price}</td>
                      <td>{o.status}</td>
                      <td>{new Date(o.order_date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </div>
    </div>
  ) : null;
};

export default PatientDashboard;
