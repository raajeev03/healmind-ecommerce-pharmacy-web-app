import React, { useEffect, useState } from "react";

const MedicineSection = () => {
  const [medicines, setMedicines] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    fetch("http://localhost:3000/medicines")
      .then((res) => res.json())
      .then((data) => setMedicines(data))
      .catch(() => console.error("Failed to fetch medicines"));
  }, []);

  const categories = ["All", ...new Set(medicines.map((m) => m.category))];

  const filtered = medicines.filter((m) => {
    return (
      (selectedCategory === "All" || m.category === selectedCategory) &&
      m.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <section className="products">
      <h2 style={{ textAlign: "center", marginBottom: "2rem" }}>
        💊 Our Medicines
      </h2>
      <div
        className="filters"
        style={{ textAlign: "center", marginBottom: "1rem" }}
      >
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={selectedCategory === cat ? "active-filter" : ""}
            style={{
              margin: "0 0.5rem",
              padding: "0.5rem 1rem",
              backgroundColor: selectedCategory === cat ? "#2a7fba" : "#ddd",
              color: selectedCategory === cat ? "#fff" : "#333",
              border: "none",
              borderRadius: "20px",
              cursor: "pointer",
            }}
          >
            {cat}
          </button>
        ))}
      </div>
      <div className="product-grid">
        {filtered.map((med) => (
          <div className="product-card" key={med.id}>
            <div
              className="product-img"
              style={{ backgroundImage: `url(${med.image_url})` }}
            />
            <div className="product-details">
              <h3>{med.name}</h3>
              <p>{med.category}</p>
              <div className="product-price">
                <span className="current-price">₹{med.price}</span>
              </div>
              <button
                className="add-to-cart"
                onClick={() => alert("Login first")}
              >
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default MedicineSection;
