import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/cart.css";

const Cart = () => {
  const [cart, setCart] = useState([]);
  const [address, setAddress] = useState({
    name: "",
    mobile: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const storedCart = JSON.parse(localStorage.getItem("cart")) || [];
    setCart(storedCart);
  }, []);

  const updateQty = (id, delta) => {
    const updated = cart.map((item) =>
      item.id === id
        ? { ...item, cartQty: Math.max(1, item.cartQty + delta) }
        : item
    );
    setCart(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
  };

  const handleRemove = (id) => {
    const confirmRemove = window.confirm(
      "Are you sure you want to remove this item?"
    );
    if (!confirmRemove) return;

    const updatedCart = cart.filter((item) => item.id !== id);
    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  };

  const handleAddressChange = (e) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.cartQty,
    0
  );

  const handlePlaceOrder = () => {
    const patient = JSON.parse(localStorage.getItem("user"));
    if (!patient) return alert("Please login first");

    const orders = cart.map((item) => ({
      patient_id: patient.id,
      shopkeeper_id: item.shopkeeper_id,
      medicine_id: item.id,
      quantity: item.cartQty,
      price: item.price * item.cartQty,
      name: item.name,
    }));

    if (orders.length === 0) return alert("Cart is empty");
    for (let key in address) {
      if (!address[key]) return alert("Please fill in all address fields");
    }
    if (!paymentMethod) return alert("Please select a payment method");

    const confirmOrder = window.confirm(
      "Are you sure you want to place the order?"
    );
    if (!confirmOrder) return;

    const total = orders.reduce((sum, item) => sum + item.price, 0);
    const orderId = "ORD" + Date.now();

    const receiptData = {
      orderId,
      orders,
      address,
      paymentMethod,
      total,
      timestamp: new Date().toLocaleString(),
    };

    fetch("http://localhost:3000/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orders, address, paymentMethod }),
    })
      .then((res) => res.text())
      .then(() => {
        localStorage.removeItem("cart");
        setCart([]);
        setOrderPlaced(true);
        // Save receipt and past orders
        localStorage.setItem("receipt", JSON.stringify(receiptData));
        const pastOrders = JSON.parse(localStorage.getItem("pastOrders")) || [];
        localStorage.setItem(
          "pastOrders",
          JSON.stringify([receiptData, ...pastOrders])
        );
        setTimeout(() => {
          setOrderPlaced(false);
          navigate("/receipt");
        }, 2000);
      })
      .catch(() => alert("Order failed"));
  };

  return (
    <div className="cart-container">
      <h2>🛒 Your Cart</h2>

      {cart.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        cart.map((item) => (
          <div className="cart-item" key={item.id}>
            <img src={item.image_url} alt={item.name} />
            <div className="cart-details">
              <h4>{item.name}</h4>
              <p>
                ₹{item.price} x {item.cartQty}
              </p>
              <div className="cart-qty">
                <button onClick={() => updateQty(item.id, -1)}>-</button>
                <span>{item.cartQty}</span>
                <button onClick={() => updateQty(item.id, 1)}>+</button>
              </div>
              <button
                className="remove-btn"
                onClick={() => handleRemove(item.id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))
      )}

      {cart.length > 0 && (
        <>
          <div className="total-price">
            <h3>Total: ₹{totalPrice.toFixed(2)}</h3>
          </div>

          <div className="address-section">
            <h3>📍 Delivery Address</h3>
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={address.name}
              onChange={handleAddressChange}
            />
            <input
              type="text"
              name="mobile"
              placeholder="Mobile Number"
              value={address.mobile}
              onChange={handleAddressChange}
            />
            <input
              type="text"
              name="area"
              placeholder="Area / Street"
              value={address.area}
              onChange={handleAddressChange}
            />
            <input
              type="text"
              name="city"
              placeholder="City"
              value={address.city}
              onChange={handleAddressChange}
            />
            <input
              type="text"
              name="state"
              placeholder="State"
              value={address.state}
              onChange={handleAddressChange}
            />
            <input
              type="text"
              name="pincode"
              placeholder="Pincode"
              value={address.pincode}
              onChange={handleAddressChange}
            />
          </div>

          <div className="payment-section">
            <h3>💳 Payment Method</h3>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="">-- Select Payment Method --</option>
              <option value="UPI">UPI</option>
              <option value="Card">Credit/Debit Card</option>
              <option value="COD">Cash on Delivery</option>
            </select>
          </div>

          <button className="place-order-btn" onClick={handlePlaceOrder}>
            Place Order
          </button>
        </>
      )}

      {orderPlaced && (
        <div className="toast">
          ✅ Order placed successfully with {paymentMethod}!
        </div>
      )}
    </div>
  );
};

export default Cart;
