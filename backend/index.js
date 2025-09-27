require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const cors = require("cors");
const db = require("./db");
const nodemailer = require("nodemailer");

const cloudinary = require("cloudinary").v2;
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "healmind-profiles",
    allowed_formats: ["jpg", "jpeg", "png"],
  },
});

const upload = multer({ storage });
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3001",
    methods: ["GET", "POST"],
  },
});

app.use(bodyParser.json());

app.use(
  cors({
    origin: "http://localhost:3001",
    credentials: true,
  })
);

// =========================
// OTP Setup
// =========================
const sendOTP = async (email, otp) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT),
      secure: false,
      auth: {
        user: process.env.OTP_EMAIL,
        pass: process.env.OTP_PASS,
      },
    });
    await transporter.verify();
    const info = await transporter.sendMail({
      from: `Healmind <${process.env.OTP_EMAIL}>`,
      to: email,
      subject: "Your OTP Code - Healmind",
      html: `<p>Hello,</p><p>Your OTP is: <strong>${otp}</strong></p><p>This OTP is valid for 5 minutes.</p>`,
    });
    console.log("✅ OTP email sent:", info.messageId);
  } catch (error) {
    console.error("❌ Failed to send OTP:", error);
    throw error;
  }
};

const otpStore = {};
app.post("/send-otp", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).send("Email is required");
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore[email] = { otp, expires: Date.now() + 5 * 60 * 1000 };
  try {
    await sendOTP(email, otp);
    res.send("OTP sent");
  } catch (err) {
    res.status(500).send("Failed to send OTP");
  }
});

app.post("/verify-otp", (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).send("Email and OTP are required");
  const stored = otpStore[email];
  if (!stored) return res.status(400).send("No OTP sent to this email");
  if (stored.otp !== otp) return res.status(401).send("Invalid OTP");
  if (Date.now() > stored.expires) {
    delete otpStore[email];
    return res.status(410).send("OTP expired");
  }
  delete otpStore[email];
  res.send("OTP verified");
});

// ============================
// Upload Profile Image Route
// ============================
app.post("/upload-profile-image", upload.single("profileImage"), (req, res) => {
  if (!req.file || !req.file.path) {
    return res.status(400).json({ error: "Image upload failed" });
  }
  res.json({ imageUrl: req.file.path });
});

// ============================
// Profile Update Route
// ============================
app.put("/profile/:role/:id", (req, res) => {
  const { role, id } = req.params;
  const {
    fullName,
    phone,
    dob,
    gender,
    license_number,
    specialization,
    pharmacy_name,
    address,
    profileImage,
    password,
  } = req.body;

  console.log("➡️ PUT /profile called for", role, "ID:", id);
  console.log("📦 Body:", req.body);

  let table = "";
  let updates = [];
  if (role === "patient") {
    table = "patients";
    updates = [
      ["full_name", fullName],
      ["phone", phone],
      ["dob", dob],
      ["gender", gender],
      ["profile_image", profileImage],
    ];
  } else if (role === "doctor") {
    table = "doctors";
    updates = [
      ["full_name", fullName],
      ["phone", phone],
      ["license_number", license_number],
      ["specialization", specialization],
      ["profile_image", profileImage],
    ];
  } else if (role === "shopkeeper") {
    table = "shopkeepers";
    updates = [
      ["pharmacy_name", pharmacy_name],
      ["phone", phone],
      ["license_number", license_number],
      ["address", address],
      ["profile_image", profileImage],
    ];
  } else {
    return res.status(400).send("Invalid role");
  }

  if (password && password.trim() !== "") {
    const hashedPassword = bcrypt.hashSync(password, 10);
    updates.push(["password", hashedPassword]);
  }

  const updateString = updates
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => `${k} = ${db.escape(v)}`)
    .join(", ");
  if (!updateString) {
    return res.status(400).send("No valid fields to update");
  }

  const sql = `UPDATE ${table} SET ${updateString} WHERE id = ?`;
  console.log("🛠 Final SQL:", sql);
  db.query(sql, [id], (err) => {
    if (err) {
      console.error("❌ SQL Error:", err);
      return res.status(500).send("Failed to update profile");
    }
    res.send("Profile updated");
  });
});

// ============================
// Socket.IO Logic
// ============================
const callParticipants = {};
io.on("connection", (socket) => {
  console.log("🔌 User connected:", socket.id);
  socket.on("joinRoom", (roomId) => {
    socket.join(roomId);
    console.log(`🔁 ${socket.id} joined room: ${roomId}`);
  });
  socket.on("ready", (roomId) => {
    if (!callParticipants[roomId]) callParticipants[roomId] = [];
    callParticipants[roomId].push(socket.id);
    if (callParticipants[roomId].length === 2) {
      io.to(callParticipants[roomId][0]).emit("initiateCall");
    }
  });
  socket.on("sendMessage", ({ roomId, sender, message, timestamp }) => {
    io.to(roomId).emit("receiveMessage", { sender, message, timestamp });
  });
  socket.on("sendSignal", (data) => {
    socket.to(data.roomId).emit("receiveSignal", data.signal);
  });
  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);
    for (const roomId in callParticipants) {
      callParticipants[roomId] = callParticipants[roomId].filter(
        (id) => id !== socket.id
      );
      if (callParticipants[roomId].length === 0) {
        delete callParticipants[roomId];
      }
    }
  });
});

// ============================
// Registration Routes
// ============================
app.post("/register/patient", async (req, res) => {
  try {
    const { fullName, email, password, phone, dob, gender } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql =
      "INSERT INTO patients (full_name, email, password, phone, dob, gender) VALUES (?, ?, ?, ?, ?, ?)";
    db.query(
      sql,
      [fullName, email, hashedPassword, phone, dob, gender],
      (err) => {
        if (err) return res.status(500).send("Registration error");
        res.send("Patient registered successfully");
      }
    );
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

app.post("/register/doctor", async (req, res) => {
  try {
    const { fullName, email, password, phone, license, specialization } =
      req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql =
      "INSERT INTO doctors (full_name, email, password, phone, license_number, specialization) VALUES (?, ?, ?, ?, ?, ?)";
    db.query(
      sql,
      [fullName, email, hashedPassword, phone, license, specialization],
      (err) => {
        if (err) return res.status(500).send("Registration error");
        res.send("Doctor registered successfully");
      }
    );
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

app.post("/register/shopkeeper", async (req, res) => {
  try {
    const { pharmacyName, email, password, phone, license, address } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql =
      "INSERT INTO shopkeepers (pharmacy_name, email, password, phone, license_number, address) VALUES (?, ?, ?, ?, ?, ?)";
    db.query(
      sql,
      [pharmacyName, email, hashedPassword, phone, license, address],
      (err) => {
        if (err) return res.status(500).send("Registration error");
        res.send("Shopkeeper registered successfully");
      }
    );
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// ============================
// Login Handler
// ============================
const loginHandler = (tableName, nameField) => {
  return async (req, res) => {
    const { email, password } = req.body;
    const sql = `SELECT * FROM ${tableName} WHERE email = ?`;
    db.query(sql, [email], async (err, results) => {
      if (err) return res.status(500).send("Database error");
      if (results.length === 0) return res.status(401).send("User not found");
      const user = results[0];
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(401).send("Invalid credentials");
      res.json({
        id: user.id,
        role: tableName,
        email: user.email,
        phone: user.phone,
        fullName: user[nameField],
        pharmacy_name: user.pharmacy_name,
        license_number: user.license_number,
        address: user.address,
        specialization: user.specialization,
        dob: user.dob,
        gender: user.gender,
        profileImage: user.profile_image || "",
      });
    });
  };
};

app.post("/login/patient", loginHandler("patients", "full_name"));
app.post("/login/doctor", loginHandler("doctors", "full_name"));
app.post("/login/shopkeeper", loginHandler("shopkeepers", "pharmacy_name"));

// ============================
// Medicines
// ============================
app.get("/medicines", (req, res) => {
  db.query("SELECT * FROM medicines", (err, results) => {
    if (err) return res.status(500).send("Error fetching medicines");
    res.json(results);
  });
});

app.post("/medicines", (req, res) => {
  const {
    name,
    category,
    quantity,
    price,
    image_url,
    shopkeeper_id,
    description,
    ingredients,
    uses,
  } = req.body;

  const sql = `
    INSERT INTO medicines 
      (name, category, quantity, price, image_url, shopkeeper_id, description, ingredients, uses)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      name,
      category,
      quantity,
      price,
      image_url,
      shopkeeper_id,
      description,
      ingredients,
      uses,
    ],
    (err) => {
      if (err) {
        console.error(err);
        return res.status(500).send("Failed to upload medicine");
      }
      res.send("Medicine uploaded successfully");
    }
  );
});

app.put("/medicines/:id", (req, res) => {
  const { quantity, price } = req.body;
  db.query(
    "UPDATE medicines SET quantity = ?, price = ? WHERE id = ?",
    [quantity, price, req.params.id],
    (err) => {
      if (err) return res.status(500).send("Failed to update medicine");
      res.send("Medicine updated successfully");
    }
  );
});

app.delete("/medicines/:id", (req, res) => {
  db.query("DELETE FROM medicines WHERE id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).send("Failed to delete medicine");
    res.send("Medicine deleted successfully");
  });
});

// ============================
// Orders
// ============================
app.post("/orders", (req, res) => {
  const orders = req.body.orders;
  const values = orders.map((o) => [
    o.patient_id,
    o.shopkeeper_id,
    o.medicine_id,
    o.quantity,
    o.price,
  ]);
  const sql =
    "INSERT INTO orders (patient_id, shopkeeper_id, medicine_id, quantity, price) VALUES ?";
  db.query(sql, [values], (err) => {
    if (err) return res.status(500).send("Failed to place order");
    res.send("Order placed successfully");
  });
});

app.get("/orders/patient/:patientId", (req, res) => {
  const sql = `
    SELECT o.*, m.name AS medicine_name, m.image_url 
    FROM orders o
    JOIN medicines m ON o.medicine_id = m.id
    WHERE o.patient_id = ?
    ORDER BY o.order_date DESC`;
  db.query(sql, [req.params.patientId], (err, results) => {
    if (err) return res.status(500).send("Failed to fetch orders");
    res.json(results);
  });
});

// ✅ Shopkeeper Route - ADDED DEBUGGING
app.get("/orders/shopkeeper/:shopkeeperId", (req, res) => {
  const shopkeeperId = req.params.shopkeeperId;
  console.log(`👀 /orders/shopkeeper/${shopkeeperId}`);
  const sql = `
    SELECT o.*,
           m.name AS medicine_name,
           m.image_url,
           p.full_name AS patient_name,
           p.phone AS patient_phone,
           p.email AS patient_email
    FROM orders o
    JOIN medicines m ON o.medicine_id = m.id
    JOIN patients p ON o.patient_id = p.id
    WHERE o.shopkeeper_id = ?
    ORDER BY o.order_date DESC`;
  db.query(sql, [shopkeeperId], (err, results) => {
    if (err) {
      console.error("❌ Failed to fetch shopkeeper orders:", err);
      return res.status(500).send("Failed to fetch orders");
    }
    console.log("✅ Results:", results);
    res.json(results);
  });
});

app.put("/orders/:id/status", (req, res) => {
  const { status } = req.body;
  const validStatuses = ["Pending", "Fulfilled", "Rejected", "Cancelled"];
  if (!validStatuses.includes(status))
    return res.status(400).send("Invalid status");
  db.query(
    "UPDATE orders SET status = ? WHERE id = ?",
    [status, req.params.id],
    (err, result) => {
      if (err) return res.status(500).send("Failed to update order status");
      if (result.affectedRows === 0)
        return res.status(404).send("Order not found");
      res.send("Order status updated successfully");
    }
  );
});

app.get("/orders/:id", (req, res) => {
  const sql = `
    SELECT o.*,
           m.name AS medicine_name,
           m.image_url,
           p.full_name AS patient_name,
           p.phone AS patient_phone,
           p.email AS patient_email,
           s.pharmacy_name
    FROM orders o
    JOIN medicines m ON o.medicine_id = m.id
    JOIN patients p ON o.patient_id = p.id
    JOIN shopkeepers s ON o.shopkeeper_id = s.id
    WHERE o.id = ?`;
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).send("Failed to fetch order details");
    if (results.length === 0) return res.status(404).send("Order not found");
    res.json(results[0]);
  });
});

// ============================
// Appointments
// ============================
app.post("/appointments", (req, res) => {
  const {
    patient_id,
    doctor_id,
    specialization,
    appointment_date,
    appointment_time,
  } = req.body;

  const checkSql = `
    SELECT * FROM appointments
    WHERE doctor_id = ? AND appointment_date = ? AND appointment_time = ? AND status != 'Rejected'`;

  db.query(
    checkSql,
    [doctor_id, appointment_date, appointment_time],
    (err, results) => {
      if (err) return res.status(500).send("Failed to validate slot");
      if (results.length > 0)
        return res.status(409).send("Slot already booked");

      const insertSql = `
      INSERT INTO appointments (
        patient_id, doctor_id, specialization, appointment_date, appointment_time, status
      ) VALUES (?, ?, ?, ?, ?, 'Pending')`;

      db.query(
        insertSql,
        [
          patient_id,
          doctor_id,
          specialization,
          appointment_date,
          appointment_time,
        ],
        (err) => {
          if (err) return res.status(500).send("Failed to book appointment");
          res.send("Appointment booked successfully");
        }
      );
    }
  );
});

app.get("/appointments/patient/:patientId", (req, res) => {
  const sql = `
    SELECT a.*, d.full_name AS doctor_name
    FROM appointments a
    JOIN doctors d ON a.doctor_id = d.id
    WHERE a.patient_id = ?
    ORDER BY a.appointment_date, a.appointment_time`;
  db.query(sql, [req.params.patientId], (err, results) => {
    if (err) return res.status(500).send("Failed to fetch appointments");
    res.json(results);
  });
});

app.get("/appointments/doctor/:doctorId", (req, res) => {
  const sql = `
    SELECT a.*, p.full_name AS patient_name
    FROM appointments a
    JOIN patients p ON a.patient_id = p.id
    WHERE a.doctor_id = ?
    ORDER BY a.appointment_date, a.appointment_time`;
  db.query(sql, [req.params.doctorId], (err, results) => {
    if (err) return res.status(500).send("Failed to fetch appointments");
    res.json(results);
  });
});

app.put("/appointments/:id/status", (req, res) => {
  const { status } = req.body;
  db.query(
    "UPDATE appointments SET status = ? WHERE id = ?",
    [status, req.params.id],
    (err) => {
      if (err) return res.status(500).send("Failed to update status");
      res.send("Status updated");
    }
  );
});

// ============================
// Available Slots
// ============================
app.get("/available-slots/:doctorId/:date", (req, res) => {
  const { doctorId, date } = req.params;
  const allSlots = [
    "10:00",
    "10:30",
    "11:00",
    "11:30",
    "12:00",
    "12:30",
    "14:00",
    "14:30",
    "15:00",
    "15:30",
    "16:00",
    "16:30",
  ];
  const sql = `
    SELECT appointment_time FROM appointments
    WHERE doctor_id = ? AND appointment_date = ? AND status != 'Rejected'`;
  db.query(sql, [doctorId, date], (err, results) => {
    if (err) return res.status(500).send("Failed to fetch slots");
    const booked = results.map((r) => r.appointment_time);
    const available = allSlots.filter((slot) => !booked.includes(slot));
    res.json({ available, booked });
  });
});

// ============================
// Doctor Info
// ============================
app.get("/doctors/specialization/:spec", (req, res) => {
  db.query(
    "SELECT id, full_name FROM doctors WHERE specialization = ?",
    [req.params.spec],
    (err, results) => {
      if (err) return res.status(500).send("Failed to fetch doctors");
      res.json(results);
    }
  );
});

app.get("/doctor/:id", (req, res) => {
  db.query(
    "SELECT id, full_name, specialization, phone, email FROM doctors WHERE id = ?",
    [req.params.id],
    (err, results) => {
      if (err) return res.status(500).send("Error fetching doctor");
      if (results.length === 0) return res.status(404).send("Doctor not found");
      res.json(results[0]);
    }
  );
});

// ============================
// Start Server
// ============================
const PORT = 3000;
server.listen(PORT, () => {
  console.log(`✅ Backend + Socket.IO running on http://localhost:${PORT}`);
});
