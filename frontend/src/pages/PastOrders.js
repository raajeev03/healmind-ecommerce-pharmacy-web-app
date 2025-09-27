import React, { useEffect, useState } from "react";

const PastOrders = () => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const all = JSON.parse(localStorage.getItem("pastOrders")) || [];
    setOrders(all);
  }, []);

  return (
    <div className="receipt-container">
      <h2>📦 Past Orders</h2>
      {orders.length === 0 ? (
        <p>No past orders found.</p>
      ) : (
        orders.map((order, i) => (
          <div key={i} className="order-summary">
            <p>
              <strong>Date:</strong> {order.timestamp}
            </p>
            <p>
              <strong>Payment:</strong> {order.paymentMethod}
            </p>
            <ul>
              {order.orders.map((item, idx) => (
                <li key={idx}>
                  {item.name} × {item.quantity} — ₹{item.price}
                </li>
              ))}
            </ul>
            <p>
              <strong>Total:</strong> ₹{order.total.toFixed(2)}
            </p>
            <hr />
          </div>
        ))
      )}
    </div>
  );
};

export default PastOrders;
