import React, { useState, useEffect } from "react";
import "../styles/login.css";
import "../styles/style.css";
import "@fortawesome/fontawesome-free/css/all.min.css";

const LoginPage = () => {
  const [activeTab, setActiveTab] = useState("patient");
  const [showPassword, setShowPassword] = useState({
    patient: false,
    doctor: false,
    shopkeeper: false,
  });
  const [formData, setFormData] = useState({
    patient: { email: "", password: "" },
    doctor: { email: "", password: "" },
    shopkeeper: { email: "", password: "" },
  });
  const [showOtpForm, setShowOtpForm] = useState(false);
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [pendingUser, setPendingUser] = useState(null);
  const [timer, setTimer] = useState(0);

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

  const login = async (role) => {
    const { email, password } = formData[role];
    if (!email || !password) {
      alert("Please fill in all fields");
      return;
    }

    try {
      const response = await fetch(`http://localhost:3000/login/${role}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        alert(errorText);
        return;
      }

      const user = await response.json();
      setPendingUser(user);

      const otpSent = await sendOTP(email);
      if (!otpSent) return;
    } catch (err) {
      console.error("Login error:", err);
      alert("Login failed.");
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
    const email = formData[activeTab].email;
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

    localStorage.setItem("user", JSON.stringify(pendingUser));

    const roleKey = {
      patients: "patient",
      doctors: "doctor",
      shopkeepers: "shopkeeper",
    }[pendingUser.role];

    window.location.href = `/dashboard/${roleKey}`;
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
            <h2>{role.charAt(0).toUpperCase() + role.slice(1)} Login</h2>

            <input
              type="email"
              placeholder="Email"
              value={formData[role].email}
              onChange={(e) => handleInputChange(role, "email", e.target.value)}
            />

            <div className="password-wrapper">
              <input
                type={showPassword[role] ? "text" : "password"}
                placeholder="Password"
                value={formData[role].password}
                onChange={(e) =>
                  handleInputChange(role, "password", e.target.value)
                }
              />
              <i
                className={`fas ${
                  showPassword[role] ? "fa-eye-slash" : "fa-eye"
                }`}
                onClick={() => togglePassword(role)}
              ></i>
            </div>

            <button onClick={() => login(role)}>Login</button>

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
              New user? <a href="/register">Register here</a>
            </p>
          </div>
        ))}
      </div>
    </>
  );
};

export default LoginPage;
