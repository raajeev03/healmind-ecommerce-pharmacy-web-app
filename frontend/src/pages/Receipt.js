import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "../styles/receipt.css";

const Receipt = () => {
  const [receipt, setReceipt] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const savedReceipt = JSON.parse(localStorage.getItem("receipt"));
    if (!savedReceipt) {
      navigate("/cart");
    } else {
      setReceipt(savedReceipt);
    }
  }, [navigate]);

  const handleDownloadPDF = () => {
    const receiptElement = document.getElementById("receipt-content");
    html2canvas(receiptElement).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF();
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save("order_receipt.pdf");
    });
  };

  if (!receipt) return null;

  const isLabTest = receipt.orders[0]?.name?.includes("@");

  return (
    <div>
      <div id="receipt-content" className="receipt-container">
        <h2>🧾 {isLabTest ? "Lab Test" : "Order"} Receipt</h2>
        <p>
          <strong>Receipt ID:</strong> {receipt.orderId}
        </p>
        <p>
          <strong>Date:</strong> {receipt.timestamp}
        </p>
        <p>
          <strong>Payment Method:</strong> {receipt.paymentMethod}
        </p>

        <h3>📍 {isLabTest ? "Patient Info" : "Delivery Address"}</h3>
        <p>
          {receipt.address.name}, {receipt.address.mobile}
        </p>
        <p>
          {receipt.address.area}, {receipt.address.city},{" "}
          {receipt.address.state} - {receipt.address.pincode}
        </p>

        <h3>{isLabTest ? "🧪 Test Booked" : "🛒 Ordered Items"}</h3>
        <ul>
          {receipt.orders.map((item, index) => (
            <li key={index}>
              {item.name} — Qty: {item.quantity} — ₹{item.price}
            </li>
          ))}
        </ul>

        <h3>💰 Total Amount: ₹{receipt.total.toFixed(2)}</h3>
      </div>

      <div style={{ textAlign: "center", marginTop: "20px" }}>
        <button
          onClick={() =>
            navigate(
              isLabTest ? "/lab-tests" : "/dashboard/patient?tab=medicines"
            )
          }
        >
          ⬅ Back to Home
        </button>
        <button onClick={handleDownloadPDF} style={{ marginLeft: "10px" }}>
          📄 Download PDF
        </button>
      </div>
    </div>
  );
};

export default Receipt;
