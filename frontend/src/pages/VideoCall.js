import React, { useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import io from "socket.io-client";
import "../styles/style.css";

const socket = io("http://localhost:3000");

const VideoCall = () => {
  const { appointmentId } = useParams();
  const localVideo = useRef();
  const remoteVideo = useRef();
  const peerRef = useRef();
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    socket.emit("joinRoom", appointmentId);
    socket.emit("ready", appointmentId);

    navigator.mediaDevices
      .getUserMedia({ audio: true, video: true })
      .then((stream) => {
        localVideo.current.srcObject = stream;

        const peer = new RTCPeerConnection();
        peerRef.current = peer;
        stream.getTracks().forEach((track) => peer.addTrack(track, stream));

        peer.ontrack = (e) => {
          remoteVideo.current.srcObject = e.streams[0];
        };

        peer.onicecandidate = (e) => {
          if (e.candidate) {
            socket.emit("sendSignal", {
              roomId: appointmentId,
              signal: { candidate: e.candidate },
            });
          }
        };

        socket.on("receiveSignal", async ({ signal }) => {
          if (signal.sdp) {
            await peer.setRemoteDescription(
              new RTCSessionDescription(signal.sdp)
            );
            if (signal.sdp.type === "offer") {
              const answer = await peer.createAnswer();
              await peer.setLocalDescription(answer);
              socket.emit("sendSignal", {
                roomId: appointmentId,
                signal: { sdp: answer },
              });
            }
          } else if (signal.candidate) {
            await peer.addIceCandidate(new RTCIceCandidate(signal.candidate));
          }
        });

        socket.on("initiateCall", async () => {
          const offer = await peer.createOffer();
          await peer.setLocalDescription(offer);
          socket.emit("sendSignal", {
            roomId: appointmentId,
            signal: { sdp: offer },
          });
        });
      });
  }, [appointmentId]);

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
          <span className="user-name">Hi, {user.name}</span>
          <button className="logout-btn" onClick={logout}>
            <i className="fas fa-sign-out-alt" /> Logout
          </button>
        </div>
      </nav>
      <div className="call-container">
        <h2>Video Call - Appointment #{appointmentId}</h2>
        <div className="video-interface">
          <video
            ref={localVideo}
            autoPlay
            muted
            style={{ width: "45%", marginRight: "5%", borderRadius: "10px" }}
          />
          <video
            ref={remoteVideo}
            autoPlay
            style={{ width: "45%", borderRadius: "10px" }}
          />
        </div>
      </div>
    </div>
  );
};

export default VideoCall;
