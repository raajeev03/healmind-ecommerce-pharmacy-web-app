import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/dashboardP.css"; // Navbar styles
import "@fortawesome/fontawesome-free/css/all.min.css";

const labsData = {
  Jharkhand: {
    Dhanbad: [
      {
        name: "IMAGICA HEALTH SCAN",
        address:
          "Adjacent to Panchsheel Palms, Dhaiya, Dhanbad, Jharkhand 826004",
        rating: 4.5,
        reviews: 245,
        enquiry: "+91 9123456781",
        openTime: "24/7",
        distance: "2.1 km",
        specialties: ["CT Scan", "MRI", "X-Ray", "Ultrasound"],
        verified: true,
        discount: 15,
      },
      {
        name: "Manipal HealthMap (CT Scan Centre)",
        address:
          "PMCH, B.C.C.L. Township, Koyla Nagar, Dhanbad, Jharkhand 826005",
        rating: 4.3,
        reviews: 189,
        enquiry: "+91 9123456782",
        openTime: "6:00 AM - 10:00 PM",
        distance: "3.5 km",
        specialties: ["CT Scan", "Blood Test", "Ultrasound"],
        verified: true,
        discount: 10,
      },
      {
        name: "Doctor Diagnostic",
        address:
          "RC6M+753 Surya Vihar Colony Road, opposite CMRI Gate, Bartand, Dhanbad, Jharkhand 826001",
        rating: 4.1,
        reviews: 156,
        enquiry: "+91 9123456783",
        openTime: "7:00 AM - 9:00 PM",
        distance: "1.8 km",
        specialties: ["X-Ray", "Blood Test", "ECG"],
        verified: false,
        discount: 5,
      },
      {
        name: "Sai Diagnostic",
        address:
          "Super Market Sadashiv Properties, Opp. Central Gurudwara, Katras Road, Bank More-826001",
        rating: 4.0,
        reviews: 98,
        enquiry: "+91 9123456784",
        openTime: "8:00 AM - 8:00 PM",
        distance: "4.2 km",
        specialties: ["Blood Test", "Ultrasound", "X-Ray"],
        verified: true,
        discount: 20,
      },
      {
        name: "Avishkar Diagnostic",
        address:
          "Nalanda Enclave, Near ICICI Bank, Kola Kusma More, Singh Mansion Sarai, Saraidhela-828127",
        rating: 4.2,
        reviews: 134,
        enquiry: "+91 9123456785",
        openTime: "6:30 AM - 9:30 PM",
        distance: "5.1 km",
        specialties: ["CT Scan", "Blood Test", "X-Ray", "Ultrasound"],
        verified: true,
        discount: 12,
      },
    ],
    Bokaro: [
      {
        name: "Multi Diagnostic Centre",
        address:
          "Plot No JB 5, Near Jitendra Cinema, Sacha Darbar Mandir, Sector 4-827004",
        rating: 4.2,
        reviews: 167,
        enquiry: "+91 9123456786",
        openTime: "7:00 AM - 10:00 PM",
        distance: "2.8 km",
        specialties: ["CT Scan", "Blood Test", "Ultrasound", "X-Ray"],
        verified: true,
        discount: 18,
      },
    ],
    Ranchi: [
      {
        name: "ADVANCED DIAGNOSTIC CENTRE",
        address: "Booty Road, Muharram Toli, Bariatu, Ranchi JH 834009",
        rating: 4.6,
        reviews: 312,
        enquiry: "+91 9123456787",
        openTime: "24/7",
        distance: "1.5 km",
        specialties: ["CT Scan", "MRI", "Blood Test", "Ultrasound", "X-Ray"],
        verified: true,
        discount: 25,
      },
      {
        name: "BERLIN DIAGNOSTICS & DAY CARE",
        address:
          "Plot No- 2711, Booty Road, Bariatu, Opp. DAV Nandraj School, Near Phed Water Tank, Ranchi JH 834009",
        rating: 4.4,
        reviews: 278,
        enquiry: "+91 9123456788",
        openTime: "6:00 AM - 11:00 PM",
        distance: "2.3 km",
        specialties: ["CT Scan", "Blood Test", "Ultrasound", "ECG"],
        verified: true,
        discount: 15,
      },
      {
        name: "DELHI DIAGNOSTICS RANCHI",
        address:
          "Plot no. 1309, Harihar Singh Road, near SBI ATM, Morabadi, Ranchi JH 834008",
        rating: 4.3,
        reviews: 198,
        enquiry: "+91 9123456789",
        openTime: "7:00 AM - 9:00 PM",
        distance: "3.7 km",
        specialties: ["Blood Test", "X-Ray", "Ultrasound"],
        verified: true,
        discount: 8,
      },
    ],
    "East Singhbhum": [
      {
        name: "Sri Ram Diagnostic Centre",
        address:
          "Ground Floor, MP Complex, Indian Bank (Allahabad Bank Building), Sher-E-Punjab Chowk, Colony-831013",
        rating: 4.1,
        reviews: 143,
        enquiry: "+91 9123456790",
        openTime: "8:00 AM - 8:00 PM",
        distance: "2.9 km",
        specialties: ["Blood Test", "X-Ray", "Ultrasound"],
        verified: false,
        discount: 10,
      },
      {
        name: "Yash Diagnostic Centre",
        address:
          "Ground Floor, Basant Vihar, Near Axis Bank ATM, Dimna Road, Mango-831012",
        rating: 4.0,
        reviews: 87,
        enquiry: "+91 9123456791",
        openTime: "7:30 AM - 9:00 PM",
        distance: "4.1 km",
        specialties: ["Blood Test", "Ultrasound", "ECG"],
        verified: true,
        discount: 12,
      },
      {
        name: "Sai Scan & Diagnostic Centre Pvt Ltd",
        address: "160, Aambagan, Dhalbhum Road, Sakchi-831001",
        rating: 4.3,
        reviews: 201,
        enquiry: "+91 9123456792",
        openTime: "6:00 AM - 10:00 PM",
        distance: "1.9 km",
        specialties: ["CT Scan", "Blood Test", "X-Ray", "Ultrasound"],
        verified: true,
        discount: 22,
      },
    ],
  },
};

const testPrices = {
  "CT Scan": {
    price: 1200,
    duration: "30 min",
    preparation: "No food 4 hours before",
  },
  Ultrasound: {
    price: 800,
    duration: "20 min",
    preparation: "Drink water 1 hour before",
  },
  "X-Ray": {
    price: 500,
    duration: "10 min",
    preparation: "Remove metal objects",
  },
  "Blood Test": {
    price: 300,
    duration: "5 min",
    preparation: "12 hour fasting required",
  },
  MRI: {
    price: 2500,
    duration: "45 min",
    preparation: "No metal objects allowed",
  },
  ECG: {
    price: 250,
    duration: "15 min",
    preparation: "Wear loose clothing",
  },
};

const styles = {
  page: {
    fontFamily: "Arial, sans-serif",
    padding: "20px",
  },
  header: {
    textAlign: "center",
    marginBottom: "30px",
  },
  filterRow: {
    display: "flex",
    gap: "20px",
    flexWrap: "wrap",
    marginBottom: "30px",
  },
  select: {
    padding: "8px",
    width: "100%",
    maxWidth: "300px",
    marginBottom: "15px",
  },
  labList: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
    gap: "20px",
    marginTop: "20px",
  },
  labCard: {
    border: "1px solid #ccc",
    borderRadius: "10px",
    padding: "15px",
    background: "white",
    transition: "all 0.3s",
  },
  labCardHover: {
    borderColor: "#007bff",
    boxShadow: "0 0 10px rgba(0, 123, 255, 0.1)",
  },
  labCardSelected: {
    border: "2px solid #007bff",
    backgroundColor: "#e6f2ff",
  },
  button: {
    padding: "10px 20px",
    background: "#007bff",
    border: "none",
    color: "white",
    cursor: "pointer",
    marginTop: "10px",
  },
};

const LabTests = () => {
  const navigate = useNavigate();
  const [selectedState, setSelectedState] = useState("Jharkhand");
  const [districts, setDistricts] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedLab, setSelectedLab] = useState(null);
  const [selectedTest, setSelectedTest] = useState("");
  const [price, setPrice] = useState(0);

  useEffect(() => {
    const availableDistricts = Object.keys(labsData[selectedState] || {});
    setDistricts(availableDistricts);
    setSelectedDistrict("");
    setSelectedLab(null);
    setSelectedTest("");
    setPrice(0);
  }, [selectedState]);

  const handleBooking = () => {
    const user = localStorage.getItem("user");
    if (!user) {
      alert("Please login to continue.");
      navigate("/login");
      return;
    }

    if (!selectedTest || !selectedLab) {
      alert("Please select a lab and a test.");
      return;
    }

    alert(
      `Booking confirmed at ${selectedLab.name} for ${selectedTest} (₹${price})`
    );
    navigate("/receipt");
  };

  return (
    <div>
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          <i className="fas fa-heartbeat logo-icon"></i>
          <span>Healmind</span>
        </div>
        <ul className="nav-links1">
          <li onClick={() => navigate("/")}>Home</li>
          <li className="active">Lab Tests</li>
          <li onClick={() => navigate("/dashboard/patient")}>Dashboard</li>
        </ul>
        <div className="nav-actions">
          <button className="login-btn" onClick={() => navigate("/login")}>
            <i className="fas fa-user"></i> Login
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div style={styles.page}>
        <div style={{ ...styles.header }}>
          <h2>🔬 Book a Lab Test</h2>
        </div>

        <div style={styles.filterRow}>
          <select
            style={styles.select}
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
          >
            <option value="">-- Select State --</option>
            {Object.keys(labsData).map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>

          {districts.length > 0 && (
            <select
              style={styles.select}
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
            >
              <option value="">-- Select District --</option>
              {districts.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Show Labs */}
        {selectedDistrict && labsData[selectedState][selectedDistrict] && (
          <div>
            <h3>🏥 Labs in {selectedDistrict}</h3>
            <div style={styles.labList}>
              {labsData[selectedState][selectedDistrict].map((lab, index) => {
                const isSelected = selectedLab?.name === lab.name;
                return (
                  <div
                    key={index}
                    onClick={() => {
                      setSelectedLab(lab);
                      setSelectedTest("");
                      setPrice(0);
                    }}
                    style={{
                      ...styles.labCard,
                      ...(isSelected ? styles.labCardSelected : {}),
                    }}
                  >
                    <h4>{lab.name}</h4>
                    <p>{lab.address}</p>
                    <p>
                      ⭐ {lab.rating} &nbsp; 📞 {lab.enquiry}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Test Selection */}
        {selectedLab && (
          <div style={{ marginTop: "2rem" }}>
            <h3>🧾 Select Test at {selectedLab.name}</h3>
            <select
              style={styles.select}
              value={selectedTest}
              onChange={(e) => {
                setSelectedTest(e.target.value);
                setPrice(testPrices[e.target.value]?.price || 0);
              }}
            >
              <option value="">-- Select Test --</option>
              {Object.entries(testPrices).map(([test, details]) => (
                <option key={test} value={test}>
                  {test} - ₹{details.price} ({details.duration})
                </option>
              ))}
            </select>

            {selectedTest && testPrices[selectedTest] && (
              <div style={{ marginTop: "1rem" }}>
                <p>
                  <strong>Total Price:</strong> ₹
                  {testPrices[selectedTest].price}
                </p>
                <p>
                  <strong>Duration:</strong> {testPrices[selectedTest].duration}
                </p>
                <p>
                  <strong>Preparation:</strong>{" "}
                  {testPrices[selectedTest].preparation}
                </p>
                <button style={styles.button} onClick={handleBooking}>
                  Book Appointment
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default LabTests;
