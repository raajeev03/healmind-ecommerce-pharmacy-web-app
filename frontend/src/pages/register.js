import React, { useState, useEffect } from "react";
import "../styles/login.css";
import "../styles/style.css";
import "@fortawesome/fontawesome-free/css/all.min.css";

const RegisterPage = () => {
  const [activeTab, setActiveTab] = useState("patient");
  const [showPassword, setShowPassword] = useState({
    patient: false,
    doctor: false,
    shopkeeper: false,
  });
  const [formData, setFormData] = useState({
    patient: {
      fullName: "",
      email: "",
      password: "",
      phone: "",
      dob: "",
      gender: "",
    },
    doctor: {
      fullName: "",
      email: "",
      password: "",
      phone: "",
      license: "",
      specialization: "",
    },
    shopkeeper: {
      pharmacyName: "",
      email: "",
      password: "",
      phone: "",
      license: "",
      address: "",
    },
  });

  const [showOtpForm, setShowOtpForm] = useState(false);
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [pendingUser, setPendingUser] = useState(null);
  const [pendingRole, setPendingRole] = useState("");
  const [timer, setTimer] = useState(0);

  const specializationOptions = [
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
  ];

  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setShowOtpForm(false);
    setOtpDigits(["", "", "", "", "", ""]);
    setTimer(0);
  };

  const handleInputChange = (role, field, value) => {
    setFormData({
      ...formData,
      [role]: {
        ...formData[role],
        [field]: value,
      },
    });
  };

  const togglePassword = (role) => {
    setShowPassword((prev) => ({
      ...prev,
      [role]: !prev[role],
    }));
  };

  const sendOTP = async (email) => {
    const otpRes = await fetch("http://localhost:3000/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (!otpRes.ok) {
      alert("Failed to send OTP");
      return false;
    }

    setShowOtpForm(true);
    setTimer(60);
    setOtpDigits(["", "", "", "", "", ""]);
    return true;
  };

  const register = async (role) => {
    const data = formData[role];
    const requiredFields = Object.values(data);
    if (requiredFields.some((v) => !v)) {
      alert("Please fill in all fields");
      return;
    }

    const sent = await sendOTP(data.email);
    if (sent) {
      setPendingUser(data);
      setPendingRole(role);
    }
  };

  const handleOtpChange = (e, index) => {
    const value = e.target.value.replace(/\D/, "");
    if (!value) return;

    const newOtp = [...otpDigits];
    newOtp[index] = value;
    setOtpDigits(newOtp);

    if (index < 5) {
      document.getElementById(`otp-input-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      const newOtp = [...otpDigits];
      newOtp[index - 1] = "";
      setOtpDigits(newOtp);
      document.getElementById(`otp-input-${index - 1}`)?.focus();
    }
  };

  const handleOtpVerify = async () => {
    const email = pendingUser.email;
    const otp = otpDigits.join("");

    if (otp.length < 6) {
      alert("Please enter complete OTP");
      return;
    }

    const verifyRes = await fetch("http://localhost:3000/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp }),
    });

    if (!verifyRes.ok) {
      alert("OTP verification failed");
      return;
    }

    const res = await fetch(`http://localhost:3000/register/${pendingRole}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pendingUser),
    });

    if (res.ok) {
      alert("Registration successful! You can now login.");
      window.location.href = "/login";
    } else {
      alert("Registration failed.");
    }
  };

  return (
    <>
      <nav className="navbar">
        <div className="logo">
          <i className="fas fa-heartbeat logo-icon"></i>
          <span>Healmind</span>
        </div>
        <ul className="nav-links">
          <li>
            <a href="/">Home</a>
          </li>
          <li>
            <a href="/products">Medicines</a>
          </li>
          <li>
            <a href="#">Lab Tests</a>
          </li>
          <li>
            <a href="#">Doctors</a>
          </li>
        </ul>
        <div className="nav-actions">
          <a href="/login" className="login-btn">
            <i className="fas fa-user"></i> Login
          </a>
        </div>
      </nav>

      <div className="auth-container">
        <div className="auth-tabs">
          {["patient", "doctor", "shopkeeper"].map((role) => (
            <button
              key={role}
              className={activeTab === role ? "active" : ""}
              onClick={() => handleTabChange(role)}
            >
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </button>
          ))}
        </div>

        {["patient", "doctor", "shopkeeper"].map((role) => (
          <div
            key={role}
            className={`auth-form ${activeTab === role ? "active" : ""}`}
          >
            <h2>{role.charAt(0).toUpperCase() + role.slice(1)} Register</h2>

            {Object.entries(formData[role]).map(([field]) => {
              if (field === "gender") {
                return (
                  <select
                    key={field}
                    onChange={(e) =>
                      handleInputChange(role, field, e.target.value)
                    }
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                );
              }
              if (field === "specialization") {
                return (
                  <select
                    key={field}
                    onChange={(e) =>
                      handleInputChange(role, field, e.target.value)
                    }
                  >
                    <option value="">Select Specialization</option>
                    {specializationOptions.map((spec) => (
                      <option key={spec} value={spec}>
                        {spec}
                      </option>
                    ))}
                  </select>
                );
              }
              if (field === "password") {
                return (
                  <div className="password-wrapper" key={field}>
                    <input
                      type={showPassword[role] ? "text" : "password"}
                      placeholder="Password"
                      onChange={(e) =>
                        handleInputChange(role, field, e.target.value)
                      }
                    />
                    <i
                      className={`fas ${
                        showPassword[role] ? "fa-eye-slash" : "fa-eye"
                      }`}
                      onClick={() => togglePassword(role)}
                    ></i>
                  </div>
                );
              }
              return (
                <input
                  key={field}
                  type={field === "dob" ? "date" : "text"}
                  placeholder={
                    field === "fullName"
                      ? "Full Name"
                      : field === "license"
                      ? activeTab === "doctor"
                        ? "Medical License Number"
                        : activeTab === "shopkeeper"
                        ? "GST Number / Pharmacy License"
                        : "License Number"
                      : field === "pharmacyName"
                      ? "Pharmacy Name"
                      : field === "phone"
                      ? "Phone"
                      : field === "address"
                      ? "Address"
                      : field.charAt(0).toUpperCase() + field.slice(1)
                  }
                  onChange={(e) =>
                    handleInputChange(role, field, e.target.value)
                  }
                />
              );
            })}

            <button onClick={() => register(role)}>Register</button>

            {showOtpForm && activeTab === role && (
              <div style={{ marginTop: "10px" }}>
                <div className="otp-container">
                  {otpDigits.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-input-${index}`}
                      type="text"
                      maxLength="1"
                      value={digit}
                      onChange={(e) => handleOtpChange(e, index)}
                      onKeyDown={(e) => handleOtpKeyDown(e, index)}
                      className="otp-box"
                    />
                  ))}
                </div>
                <button onClick={handleOtpVerify}>Validate OTP</button>
                <div style={{ marginTop: "8px" }}>
                  {timer > 0 ? (
                    <span>Resend OTP in {timer} sec</span>
                  ) : (
                    <button onClick={() => sendOTP(formData[role].email)}>
                      Resend OTP
                    </button>
                  )}
                </div>
              </div>
            )}

            <p>
              Already have an account? <a href="/login">Login here</a>
            </p>
          </div>
        ))}
      </div>
    </>
  );
};

export default RegisterPage;
