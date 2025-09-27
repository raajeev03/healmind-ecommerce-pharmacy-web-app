import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import io from "socket.io-client";
import "../styles/style.css";

const socket = io("http://localhost:3000");

const ChatRoom = () => {
  const { appointmentId } = useParams();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const user = JSON.parse(localStorage.getItem("user"));
  const messagesEndRef = useRef(null);

  useEffect(() => {
    socket.emit("joinRoom", appointmentId);

    socket.on("receiveMessage", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    return () => {
      socket.emit("leaveRoom", appointmentId);
      socket.off("receiveMessage");
    };
  }, [appointmentId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (message.trim()) {
      const newMessage = {
        roomId: appointmentId,
        sender: user?.name || "",
        email: user?.email || "",
        role: user?.role || "",
        message,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }),
      };

      // Emit only — do NOT locally append to avoid duplication
      socket.emit("sendMessage", newMessage);
      setMessage("");
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <div>
      <nav className="navbar">
        <div className="logo">
          <i className="fas fa-heartbeat logo-icon"></i>
          <span>Healmind</span>
        </div>
        <div className="nav-actions">
          <span className="user-name">
            Hi, {user?.role === "doctors" ? `Dr. ${user.name}` : user.name}
          </span>
          <button className="logout-btn" onClick={logout}>
            <i className="fas fa-sign-out-alt" /> Logout
          </button>
        </div>
      </nav>

      <div className="chat-room">
        <h2>Chat Room - Appointment #{appointmentId}</h2>
        <div className="chat-box">
          {messages.map((m, idx) => {
            const isOwn =
              m?.email?.toLowerCase() === user?.email?.toLowerCase() &&
              m?.role?.toLowerCase() === user?.role?.toLowerCase();

            return (
              <div
                key={idx}
                className={`chat-bubble ${isOwn ? "own" : "other"}`}
              >
                <div>
                  <div className="chat-header">
                    <strong>{isOwn ? "You" : m.sender}</strong>{" "}
                    <span className="timestamp">{m.timestamp}</span>
                  </div>
                  <div className="chat-text">{m.message}</div>
                </div>
              </div>
            );
          })}

          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input">
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type your message..."
          />
          <button onClick={sendMessage}>Send</button>
        </div>
      </div>
    </div>
  );
};

export default ChatRoom;
