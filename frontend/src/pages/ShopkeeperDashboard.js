import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/dashboardP.css";
import "../styles/style.css";
import "@fortawesome/fontawesome-free/css/all.min.css";

const ShopkeeperDashboard = () => {
  const [user, setUser] = useState(null);
  const [medicines, setMedicines] = useState([]);
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [activeTab, setActiveTab] = useState("stock");

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [newMedicine, setNewMedicine] = useState({
    name: "",
    category: "",
    quantity: "",
    price: "",
    image_url: "",
    description: "",
    ingredients: "",
    uses: "",
  });

  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return navigate("/login");
    const parsed = JSON.parse(stored);
    if (parsed.role !== "shopkeepers") return navigate("/login");
    setUser(parsed);
  }, [navigate]);

  const fetchMedicines = () => {
    fetch("http://localhost:3000/medicines")
      .then((res) => res.json())
      .then((data) => setMedicines(data))
      .catch((err) => console.error("Failed to fetch medicines:", err));
  };

  const fetchOrders = () => {
    if (!user) return;
    fetch(`http://localhost:3000/orders/shopkeeper/${user.id}`)
      .then((res) => res.json())
      .then((data) => {
        setOrders(data);
        setFilteredOrders(data);
      })
      .catch((err) => console.error("Failed to fetch orders:", err));
  };

  // Auto-refresh effect
  useEffect(() => {
    if (user && activeTab === "orders") {
      fetchOrders();

      // Set up auto-refresh every 30 seconds
      const intervalId = setInterval(() => {
        fetchOrders();
      }, 30000);

      // Cleanup interval on component unmount or tab change
      return () => clearInterval(intervalId);
    }
  }, [user, activeTab]);

  useEffect(() => {
    if (user) {
      fetchMedicines();
      if (activeTab === "orders") {
        fetchOrders();
      }
    }
  }, [user, activeTab]);

  // Filter orders based on search term and status
  useEffect(() => {
    let filtered = orders;

    // Filter by search term (patient name)
    if (searchTerm) {
      filtered = filtered.filter((order) =>
        order.patient_name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (statusFilter !== "All") {
      filtered = filtered.filter((order) => order.status === statusFilter);
    }

    setFilteredOrders(filtered);
  }, [orders, searchTerm, statusFilter]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleEdit = (id, field, value) => {
    setMedicines((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              [field]:
                field === "price" || field === "quantity"
                  ? Number(value)
                  : value,
            }
          : m
      )
    );
  };

  const saveEdit = (id) => {
    const updated = medicines.find((m) => m.id === id);
    fetch(`http://localhost:3000/medicines/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        quantity: updated.quantity,
        price: updated.price,
        description: updated.description,
        ingredients: updated.ingredients,
        uses: updated.uses,
      }),
    })
      .then(() => {
        setEditingId(null);
        fetchMedicines();
        alert("Medicine updated successfully!");
      })
      .catch(() => alert("Failed to update medicine"));
  };

  const deleteMedicine = (id) => {
    if (window.confirm("Are you sure you want to delete this medicine?")) {
      fetch(`http://localhost:3000/medicines/${id}`, {
        method: "DELETE",
      })
        .then((res) => res.text())
        .then(() => {
          fetchMedicines();
          alert("Medicine deleted successfully!");
        })
        .catch(() => alert("Failed to delete medicine"));
    }
  };

  const addMedicine = () => {
    // Validate required fields
    if (
      !newMedicine.name ||
      !newMedicine.category ||
      !newMedicine.quantity ||
      !newMedicine.price
    ) {
      alert(
        "Please fill in all required fields (Name, Category, Quantity, Price)"
      );
      return;
    }

    fetch("http://localhost:3000/medicines", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newMedicine, shopkeeper_id: user.id }),
    })
      .then(() => {
        setNewMedicine({
          name: "",
          category: "",
          quantity: "",
          price: "",
          image_url: "",
          description: "",
          ingredients: "",
          uses: "",
        });
        fetchMedicines();
        alert("Medicine added successfully!");
      })
      .catch(() => alert("Failed to add medicine"));
  };

  const processOrder = (orderId, action) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    let newStatus;
    let confirmMessage;

    if (action === "fulfill") {
      // Check if sufficient stock is available
      const medicine = medicines.find((m) => m.id === order.medicine_id);
      if (medicine && medicine.quantity < order.quantity) {
        alert(
          `Insufficient stock! Available: ${medicine.quantity}, Required: ${order.quantity}`
        );
        return;
      }
      newStatus = "Fulfilled";
      confirmMessage = "Are you sure you want to fulfill this order?";
    } else {
      newStatus = "Rejected";
      confirmMessage = "Are you sure you want to reject this order?";
    }

    if (!window.confirm(confirmMessage)) return;

    fetch(`http://localhost:3000/orders/${orderId}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to update order status");
        return res.text();
      })
      .then(() => {
        if (action === "fulfill") {
          // Update medicine stock
          const medicine = medicines.find((m) => m.id === order.medicine_id);
          const newQuantity = medicine.quantity - order.quantity;

          return fetch(`http://localhost:3000/medicines/${order.medicine_id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              quantity: newQuantity,
              price: medicine.price,
            }),
          });
        }
      })
      .then(() => {
        alert(
          `Order ${
            action === "fulfill" ? "fulfilled" : "rejected"
          } successfully!`
        );
        fetchOrders();
        fetchMedicines(); // Refresh medicines to show updated stock
      })
      .catch((err) => {
        console.error("Error processing order:", err);
        alert("Failed to process order");
      });
  };

  // Calculate stats
  const lowStockCount = medicines.filter((m) => m.quantity < 20).length;
  const pendingOrdersCount = orders.filter(
    (o) => o.status === "Pending"
  ).length;
  const fulfilledOrdersCount = orders.filter(
    (o) => o.status === "Fulfilled"
  ).length;
  const rejectedOrdersCount = orders.filter(
    (o) => o.status === "Rejected"
  ).length;

  return (
    <div>
      <nav className="navbar">
        <div className="logo">
          <i className="fas fa-heartbeat logo-icon"></i>
          <span>Healmind</span>
        </div>
        <ul className="nav-links1">
          <li
            className={activeTab === "stock" ? "active" : ""}
            onClick={() => setActiveTab("stock")}
          >
            Stock Management
          </li>
          <li
            className={activeTab === "orders" ? "active" : ""}
            onClick={() => setActiveTab("orders")}
          >
            Order Management
            {pendingOrdersCount > 0 && (
              <span className="notification-badge">{pendingOrdersCount}</span>
            )}
          </li>
        </ul>
        <div className="nav-actions">
          <span className="user-name">
            Hi, {user?.pharmacy_name || user?.name?.split(" ")[0]}
          </span>
          <button className="logout-btn" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>

          <img
            src={
              user?.profileImage ||
              "https://i.ibb.co/0jqHpnp/default-avatar.png"
            }
            alt="avatar"
            className="avatar"
            onClick={() => navigate("/profile")}
          />
        </div>
      </nav>

      <div className="dashboard-container">
        {activeTab === "stock" && (
          <>
            <h2>📦 Stock Management</h2>
            <div className="stats-container">
              <div className="stat-card" style={{ background: "#e8f5e8" }}>
                <h4>Total Products</h4>
                <p
                  style={{
                    fontSize: "24px",
                    fontWeight: "bold",
                    color: "#2ecc71",
                  }}
                >
                  {medicines.length}
                </p>
              </div>
              <div
                className="stat-card"
                style={{
                  background: lowStockCount > 0 ? "#ffe8e8" : "#e8f5e8",
                }}
              >
                <h4>Low Stock (&lt; 20 units)</h4>
                <p
                  style={{
                    fontSize: "24px",
                    fontWeight: "bold",
                    color: lowStockCount > 0 ? "#e74c3c" : "#2ecc71",
                  }}
                >
                  {lowStockCount}
                </p>
              </div>
            </div>

            <h3 style={{ marginTop: "2rem" }}>➕ Add New Medicine</h3>
            <div className="form-row">
              <input
                type="text"
                placeholder="Medicine Name *"
                value={newMedicine.name}
                onChange={(e) =>
                  setNewMedicine({ ...newMedicine, name: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Category *"
                value={newMedicine.category}
                onChange={(e) =>
                  setNewMedicine({ ...newMedicine, category: e.target.value })
                }
              />
              <input
                type="number"
                placeholder="Quantity *"
                value={newMedicine.quantity}
                onChange={(e) =>
                  setNewMedicine({ ...newMedicine, quantity: e.target.value })
                }
              />
              <input
                type="number"
                placeholder="Price *"
                value={newMedicine.price}
                onChange={(e) =>
                  setNewMedicine({ ...newMedicine, price: e.target.value })
                }
              />
              <input
                type="url"
                placeholder="Image URL"
                value={newMedicine.image_url}
                onChange={(e) =>
                  setNewMedicine({ ...newMedicine, image_url: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Description"
                value={newMedicine.description}
                onChange={(e) =>
                  setNewMedicine({
                    ...newMedicine,
                    description: e.target.value,
                  })
                }
              />
              <input
                type="text"
                placeholder="Ingredients"
                value={newMedicine.ingredients}
                onChange={(e) =>
                  setNewMedicine({
                    ...newMedicine,
                    ingredients: e.target.value,
                  })
                }
              />
              <input
                type="text"
                placeholder="Uses"
                value={newMedicine.uses}
                onChange={(e) =>
                  setNewMedicine({ ...newMedicine, uses: e.target.value })
                }
              />
              <button onClick={addMedicine}>Add Medicine</button>
            </div>

            <h3 style={{ marginTop: "2rem" }}>📋 All Medicines</h3>
            <div style={{ overflowX: "auto" }}>
              <table className="medicine-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Description</th>
                    <th>Ingredients</th>
                    <th>Uses</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {medicines.map((med) => (
                    <tr
                      key={med.id}
                      style={{
                        backgroundColor: med.quantity < 20 ? "#ffe8e8" : "",
                      }}
                    >
                      <td>
                        <img src={med.image_url} alt={med.name} height="40" />
                      </td>
                      <td>{med.name}</td>
                      <td>{med.category}</td>
                      <td>
                        {editingId === med.id ? (
                          <input
                            type="number"
                            value={med.quantity}
                            onChange={(e) =>
                              handleEdit(med.id, "quantity", e.target.value)
                            }
                          />
                        ) : (
                          <span
                            style={{
                              color: med.quantity < 20 ? "#e74c3c" : "inherit",
                            }}
                          >
                            {med.quantity}
                            {med.quantity < 20 && " ⚠️"}
                          </span>
                        )}
                      </td>
                      <td>
                        {editingId === med.id ? (
                          <input
                            type="number"
                            value={med.price}
                            onChange={(e) =>
                              handleEdit(med.id, "price", e.target.value)
                            }
                          />
                        ) : (
                          `₹${med.price}`
                        )}
                      </td>
                      <td>
                        {editingId === med.id ? (
                          <input
                            type="text"
                            value={med.description || ""}
                            onChange={(e) =>
                              handleEdit(med.id, "description", e.target.value)
                            }
                          />
                        ) : (
                          <span title={med.description}>
                            {med.description
                              ? med.description.length > 50
                                ? med.description.substring(0, 50) + "..."
                                : med.description
                              : "N/A"}
                          </span>
                        )}
                      </td>
                      <td>
                        {editingId === med.id ? (
                          <input
                            type="text"
                            value={med.ingredients || ""}
                            onChange={(e) =>
                              handleEdit(med.id, "ingredients", e.target.value)
                            }
                          />
                        ) : (
                          <span title={med.ingredients}>
                            {med.ingredients
                              ? med.ingredients.length > 30
                                ? med.ingredients.substring(0, 30) + "..."
                                : med.ingredients
                              : "N/A"}
                          </span>
                        )}
                      </td>
                      <td>
                        {editingId === med.id ? (
                          <input
                            type="text"
                            value={med.uses || ""}
                            onChange={(e) =>
                              handleEdit(med.id, "uses", e.target.value)
                            }
                          />
                        ) : (
                          <span title={med.uses}>
                            {med.uses
                              ? med.uses.length > 30
                                ? med.uses.substring(0, 30) + "..."
                                : med.uses
                              : "N/A"}
                          </span>
                        )}
                      </td>
                      <td>
                        {editingId === med.id ? (
                          <div style={{ display: "flex", gap: "5px" }}>
                            <button onClick={() => saveEdit(med.id)}>
                              <i className="fas fa-save"></i> Save
                            </button>
                            <button onClick={() => setEditingId(null)}>
                              <i className="fas fa-times"></i> Cancel
                            </button>
                          </div>
                        ) : (
                          <div style={{ display: "flex", gap: "5px" }}>
                            <button onClick={() => setEditingId(med.id)}>
                              <i className="fas fa-edit"></i> Edit
                            </button>
                            <button
                              onClick={() => deleteMedicine(med.id)}
                              style={{
                                backgroundColor: "#e74c3c",
                                color: "#fff",
                              }}
                            >
                              <i className="fas fa-trash"></i> Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === "orders" && (
          <>
            <h2>📋 Order Management</h2>

            {/* Enhanced Stats Cards */}
            <div className="stats-container">
              <div className="stat-card" style={{ background: "#fff3cd" }}>
                <h4>Pending Orders</h4>
                <p
                  style={{
                    fontSize: "24px",
                    fontWeight: "bold",
                    color: "#f39c12",
                  }}
                >
                  {pendingOrdersCount}
                </p>
              </div>
              <div className="stat-card" style={{ background: "#d4edda" }}>
                <h4>Fulfilled Orders</h4>
                <p
                  style={{
                    fontSize: "24px",
                    fontWeight: "bold",
                    color: "#28a745",
                  }}
                >
                  {fulfilledOrdersCount}
                </p>
              </div>
              <div className="stat-card" style={{ background: "#f8d7da" }}>
                <h4>Rejected Orders</h4>
                <p
                  style={{
                    fontSize: "24px",
                    fontWeight: "bold",
                    color: "#dc3545",
                  }}
                >
                  {rejectedOrdersCount}
                </p>
              </div>
              <div className="stat-card" style={{ background: "#e2e3e5" }}>
                <h4>Total Orders</h4>
                <p
                  style={{
                    fontSize: "24px",
                    fontWeight: "bold",
                    color: "#6c757d",
                  }}
                >
                  {orders.length}
                </p>
              </div>
            </div>

            {/* Search and Filter Section */}
            <div className="search-filter-container">
              <div className="search-box">
                <i className="fas fa-search"></i>
                <input
                  type="text"
                  placeholder="Search by patient name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    className="clear-search"
                    onClick={() => setSearchTerm("")}
                    title="Clear search"
                  >
                    <i className="fas fa-times"></i>
                  </button>
                )}
              </div>

              <div className="filter-dropdown">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Fulfilled">Fulfilled</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div className="auto-refresh-indicator">
                <i className="fas fa-sync-alt"></i>
                <span>Auto-refresh: 30s</span>
              </div>
            </div>

            {/* Results Summary */}
            <div className="results-summary">
              <p>
                Showing {filteredOrders.length} of {orders.length} orders
                {searchTerm && ` for "${searchTerm}"`}
                {statusFilter !== "All" && ` with status "${statusFilter}"`}
              </p>
            </div>

            {filteredOrders.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px" }}>
                <i
                  className="fas fa-inbox"
                  style={{ fontSize: "48px", color: "#ccc" }}
                ></i>
                <p>
                  {orders.length === 0
                    ? "No orders found."
                    : "No orders match your search criteria."}
                </p>
                {(searchTerm || statusFilter !== "All") && (
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setStatusFilter("All");
                    }}
                    style={{
                      marginTop: "10px",
                      padding: "8px 16px",
                      backgroundColor: "#007bff",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="medicine-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Patient</th>
                      <th>Medicine</th>
                      <th>Image</th>
                      <th>Quantity</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th>Order Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order) => (
                      <tr key={order.id}>
                        <td>#{order.id}</td>
                        <td>
                          <span
                            style={{
                              backgroundColor:
                                searchTerm &&
                                order.patient_name
                                  .toLowerCase()
                                  .includes(searchTerm.toLowerCase())
                                  ? "#ffeb3b"
                                  : "transparent",
                              padding: searchTerm ? "2px 4px" : "0",
                              borderRadius: "3px",
                            }}
                          >
                            {order.patient_name}
                          </span>
                        </td>
                        <td>{order.medicine_name}</td>
                        <td>
                          <img
                            src={order.image_url}
                            alt={order.medicine_name}
                            height="40"
                            style={{ borderRadius: "4px" }}
                          />
                        </td>
                        <td>{order.quantity}</td>
                        <td>₹{order.price}</td>
                        <td>
                          <span
                            className={`status-badge status-${order.status.toLowerCase()}`}
                            style={{
                              padding: "4px 8px",
                              borderRadius: "12px",
                              fontSize: "12px",
                              fontWeight: "bold",
                              backgroundColor:
                                order.status === "Pending"
                                  ? "#fff3cd"
                                  : order.status === "Fulfilled"
                                  ? "#d4edda"
                                  : order.status === "Rejected"
                                  ? "#f8d7da"
                                  : "#e2e3e5",
                              color:
                                order.status === "Pending"
                                  ? "#856404"
                                  : order.status === "Fulfilled"
                                  ? "#155724"
                                  : order.status === "Rejected"
                                  ? "#721c24"
                                  : "#6c757d",
                            }}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td>
                          {new Date(order.order_date).toLocaleDateString()}
                        </td>
                        <td>
                          {order.status === "Pending" ? (
                            <div style={{ display: "flex", gap: "5px" }}>
                              <button
                                onClick={() =>
                                  processOrder(order.id, "fulfill")
                                }
                                style={{
                                  backgroundColor: "#28a745",
                                  color: "#fff",
                                  border: "none",
                                  padding: "5px 10px",
                                  borderRadius: "4px",
                                  cursor: "pointer",
                                  fontSize: "12px",
                                }}
                                title="Fulfill Order"
                              >
                                <i className="fas fa-check"></i> Fulfill
                              </button>
                              <button
                                onClick={() => processOrder(order.id, "reject")}
                                style={{
                                  backgroundColor: "#dc3545",
                                  color: "#fff",
                                  border: "none",
                                  padding: "5px 10px",
                                  borderRadius: "4px",
                                  cursor: "pointer",
                                  fontSize: "12px",
                                }}
                                title="Reject Order"
                              >
                                <i className="fas fa-times"></i> Reject
                              </button>
                            </div>
                          ) : (
                            <span
                              style={{ color: "#6c757d", fontSize: "12px" }}
                            >
                              {order.status === "Fulfilled"
                                ? "✅ Completed"
                                : "❌ Rejected"}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      <style jsx>{`
        .notification-badge {
          background-color: #e74c3c;
          color: white;
          border-radius: 50%;
          padding: 2px 6px;
          font-size: 10px;
          margin-left: 5px;
          min-width: 16px;
          text-align: center;
        }

        .nav-links1 li {
          position: relative;
        }

        .form-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 10px;
          margin-bottom: 20px;
        }

        .form-row input,
        .form-row button {
          padding: 10px;
          border: 1px solid #ddd;
          border-radius: 4px;
        }

        .form-row button {
          background-color: #007bff;
          color: white;
          cursor: pointer;
          transition: background-color 0.3s;
        }

        .form-row button:hover {
          background-color: #0056b3;
        }

        .medicine-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
        }

        .medicine-table th,
        .medicine-table td {
          border: 1px solid #ddd;
          padding: 8px;
          text-align: left;
        }

        .medicine-table th {
          background-color: #f8f9fa;
          font-weight: bold;
        }

        .medicine-table tr:nth-child(even) {
          background-color: #f9f9f9;
        }

        .medicine-table button {
          padding: 5px 10px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
          transition: background-color 0.3s;
        }

        .stats-container {
          display: flex;
          gap: 20px;
          margin-bottom: 20px;
        }

        .stat-card {
          flex: 1;
          padding: 15px;
          border-radius: 8px;
          text-align: center;
        }

        .stat-card h4 {
          margin: 0 0 10px 0;
          font-size: 14px;
          color: #666;
        }

        .stat-card p {
          margin: 0;
          font-size: 24px;
          font-weight: bold;
        }

        .search-filter-container {
          display: flex;
          gap: 15px;
          align-items: center;
          margin-bottom: 20px;
          padding: 15px;
          background-color: #f8f9fa;
          border-radius: 8px;
          flex-wrap: wrap;
        }

        .search-box {
          position: relative;
          flex: 2;
          min-width: 250px;
        }

        .search-box i {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #666;
        }

        .search-box input {
          width: 100%;
          padding: 10px 40px 10px 35px;
          border: 1px solid #ddd;
          border-radius: 25px;
          font-size: 14px;
          outline: none;
          transition: border-color 0.3s;
        }

        .search-box input:focus {
          border-color: #007bff;
          box-shadow: 0 0 5px rgba(0, 123, 255, 0.3);
        }

        .clear-search {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #666;
          cursor: pointer;
          padding: 5px;
          border-radius: 50%;
          transition: background-color 0.3s;
        }

        .clear-search:hover {
          background-color: #f0f0f0;
        }

        .filter-dropdown {
          flex: 1;
          min-width: 150px;
        }

        .filter-dropdown select {
          width: 100%;
          padding: 10px;
          border: 1px solid #ddd;
          border-radius: 5px;
          font-size: 14px;
          background-color: white;
          cursor: pointer;
          outline: none;
          transition: border-color 0.3s;
        }

        .filter-dropdown select:focus {
          border-color: #007bff;
        }

        .auto-refresh-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #28a745;
          font-size: 12px;
          background-color: #d4edda;
          padding: 8px 12px;
          border-radius: 15px;
          border: 1px solid #c3e6cb;
        }

        .auto-refresh-indicator i {
          font-size: 10px;
          animation: spin 2s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .results-summary {
          margin: 15px 0;
          padding: 10px 15px;
          background-color: #e9ecef;
          border-radius: 5px;
          color: #495057;
          font-size: 14px;
        }

        @media (max-width: 768px) {
          .stats-container {
            flex-direction: column;
          }

          .form-row {
            grid-template-columns: 1fr;
          }

          .medicine-table {
            font-size: 12px;
          }

          .medicine-table th,
          .medicine-table td {
            padding: 4px;
          }

          .search-filter-container {
            flex-direction: column;
            align-items: stretch;
          }

          .search-box,
          .filter-dropdown {
            min-width: auto;
            width: 100%;
          }

          .auto-refresh-indicator {
            justify-content: center;
          }
        }

        @media (max-width: 480px) {
          .stats-container {
            gap: 10px;
          }

          .stat-card {
            padding: 10px;
          }

          .stat-card h4 {
            font-size: 12px;
          }

          .stat-card p {
            font-size: 18px;
          }
        `}</style>
    </div>
  );
};

export default ShopkeeperDashboard;
