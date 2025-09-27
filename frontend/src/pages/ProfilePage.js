// src/pages/ProfilePage.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/style.css";

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    dob: "",
    gender: "",
    license_number: "",
    specialization: "",
    pharmacy_name: "",
    address: "",
    profileImage: "",
  });

  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return navigate("/login");

    const parsed = JSON.parse(stored);
    setUser(parsed);

    const normalizedRole = parsed.role?.replace(/s$/, "") || parsed.role;
    setRole(normalizedRole);

    setFormData({
      fullName:
        parsed.fullName ||
        parsed.full_name ||
        parsed.name ||
        parsed.pharmacy_name ||
        "",
      email: parsed.email || "",
      phone: parsed.phone || "",
      password: "",
      dob: parsed.dob || "",
      gender: parsed.gender || "",
      license_number: parsed.license_number || "",
      specialization: parsed.specialization || "",
      pharmacy_name: parsed.pharmacy_name || "",
      address: parsed.address || "",
      profileImage: parsed.profileImage || "",
    });
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size should be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, profileImage: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    try {
      const updated = { ...user, ...formData };
      localStorage.setItem("user", JSON.stringify(updated));

      const response = await fetch(
        `http://localhost:3000/profile/${role}/${user.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update profile");
      }

      alert("Profile updated successfully!");
      navigate(-1);
    } catch (error) {
      console.error("Error updating profile:", error);
      alert(
        "Profile updated locally, but failed to sync with server. Please try again later."
      );
      navigate(-1);
    }
  };

  if (!user) return null;

  return (
    <div>
      <nav className="navbar">
        <div className="logo">
          <i className="fas fa-heartbeat logo-icon"></i>
          <span>Healmind</span>
        </div>
        <ul className="nav-links">
          {role === "patient" && (
            <>
              <li>
                <a href="/dashboard/patient">Medicines</a>
              </li>
              <li>
                <a href="/dashboard/patient">Consult a Doctor</a>
              </li>
              <li>
                <a href="/dashboard/patient">Your Orders</a>
              </li>
            </>
          )}
          {role === "doctor" && (
            <li>
              <a href="/dashboard/doctor">Appointments</a>
            </li>
          )}
          {role === "shopkeeper" && (
            <li>
              <a href="/dashboard/shopkeeper">Stock</a>
            </li>
          )}
        </ul>
        <div className="nav-actions">
          <span className="user-name">
            Hi, {formData.fullName?.split(" ")[0]}
          </span>
          <button
            className="login-btn"
            onClick={() => {
              localStorage.removeItem("user");
              navigate("/login");
            }}
          >
            <i className="fas fa-user"></i> Logout
          </button>
          <img
            src={
              formData.profileImage ||
              "https://i.ibb.co/0jqHpnp/default-avatar.png"
            }
            alt="avatar"
            className="avatar"
            onClick={() => navigate("/profile")}
          />
        </div>
      </nav>

      <div className="dashboard-container">
        <h2>👤 Edit Profile</h2>
        <div className="profile-form">
          <div className="form-group" style={{ textAlign: "center" }}>
            <div className="image-upload-container">
              <img
                src={
                  formData.profileImage ||
                  "https://i.ibb.co/0jqHpnp/default-avatar.png"
                }
                alt="avatar"
                className="avatar-preview"
                style={{
                  width: "120px",
                  height: "120px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "4px solid #e0e0e0",
                  marginBottom: "15px",
                }}
              />
              <div>
                <label htmlFor="imageUpload" className="image-upload-btn">
                  <i className="fas fa-camera"></i> Change Photo
                </label>
                <input
                  id="imageUpload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ display: "none" }}
                />
              </div>
              {formData.profileImage && (
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, profileImage: "" }))
                  }
                  className="remove-image-btn"
                  style={{
                    marginTop: "10px",
                    padding: "5px 10px",
                    backgroundColor: "#ff4757",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "12px",
                  }}
                >
                  Remove Photo
                </button>
              )}
            </div>
          </div>

          <div className="form-group">
            <label>Full Name</label>
            <input
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Email (Read Only)</label>
            <input name="email" value={formData.email} readOnly />
          </div>

          <div className="form-group">
            <label>Phone</label>
            <input
              name="phone"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>New Password (Leave blank to keep current)</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter new password"
            />
          </div>

          {role === "patient" && (
            <>
              <div className="form-group">
                <label>Date of Birth</label>
                <input
                  type="date"
                  name="dob"
                  value={formData.dob}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </>
          )}

          {role === "doctor" && (
            <>
              <div className="form-group">
                <label>Medical License Number</label>
                <input
                  name="license_number"
                  value={formData.license_number}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Specialization</label>
                <select
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                >
                  {formData.specialization && (
                    <option value={formData.specialization}>
                      {formData.specialization}
                    </option>
                  )}
                  {[
                    "Cardiologist",
                    "Dermatologist",
                    "General Physician",
                    "Gynecologist",
                    "Neurologist",
                    "Pediatrician",
                    "Psychiatrist",
                    "Urologist",
                  ]
                    .filter((spec) => spec !== formData.specialization)
                    .map((spec) => (
                      <option key={spec} value={spec}>
                        {spec}
                      </option>
                    ))}
                </select>
              </div>
            </>
          )}

          {role === "shopkeeper" && (
            <>
              <div className="form-group">
                <label>Pharmacy Name</label>
                <input
                  name="pharmacy_name"
                  value={formData.pharmacy_name}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>License / GST Number</label>
                <input
                  name="license_number"
                  value={formData.license_number}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Pharmacy Address</label>
                <input
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                />
              </div>
            </>
          )}

          <button className="btn-primary" onClick={handleSave}>
            Save / Update
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
