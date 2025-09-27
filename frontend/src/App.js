import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/home";
import LoginPage from "./pages/login";
import RegisterPage from "./pages/register";
import PatientDashboard from "./pages/PatientDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import ShopkeeperDashboard from "./pages/ShopkeeperDashboard";
import Cart from "./pages/Cart";
import Receipt from "./pages/Receipt";
import PastOrders from "./pages/PastOrders";
import ChatRoom from "./pages/ChatRoom";
import AudioCall from "./pages/AudioCall";
import VideoCall from "./pages/VideoCall";
import ProfilePage from "./pages/ProfilePage";
import LabTests from "./pages/LabTests";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard/patient" element={<PatientDashboard />} />
        <Route path="/dashboard/doctor" element={<DoctorDashboard />} />
        <Route path="/dashboard/shopkeeper" element={<ShopkeeperDashboard />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/receipt" element={<Receipt />} />
        <Route path="/orders" element={<PastOrders />} />
        <Route path="/chat/:appointmentId" element={<ChatRoom />} />
        <Route path="/audio-call/:appointmentId" element={<AudioCall />} />
        <Route path="/video-call/:appointmentId" element={<VideoCall />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/lab-tests" element={<LabTests />} />
      </Routes>
    </Router>
  );
}

export default App;
