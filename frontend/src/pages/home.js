import React, { useEffect } from "react";

import MedicineSection from "../pages/MedicineSection";
import { useNavigate } from "react-router-dom";
import "../styles/style.css";
import "@fortawesome/fontawesome-free/css/all.min.css";

const Home = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleProtectedClick = (e, path) => {
    e.preventDefault();
    const user = localStorage.getItem("user");
    if (user) navigate(path);
    else {
      alert("Please login to continue.");
      navigate("/login");
    }
  };

  return (
    <>
      <div className="announcement-bar">
        <p>
          🛒 Free delivery on all orders above ₹499 | 🏥 24/7 Doctor Support
          Available
        </p>
      </div>

      <nav className="navbar">
        <div className="logo">
          <i className="fas fa-heartbeat logo-icon"></i>
          <span>Healmind</span>
        </div>
        <div className="nav-container">
          <ul className="nav-links">
            <li>
              <a href="/" className="active">
                Home
              </a>
            </li>
            <li>
              <a href="#medicines">Medicines</a>
            </li>
            <li>
              <a href="/lab-tests">Lab Tests</a>
            </li>
            <li>
              <a href="#">Doctors</a>
            </li>
            <li>
              <a href="/blog">Health Blog</a>
            </li>
            <li>
              <a
                href="#"
                onClick={(e) => handleProtectedClick(e, "/patient-dashboard")}
              >
                Your Orders
              </a>
            </li>
          </ul>
          <div className="nav-actions">
            <div className="search-box">
              <input type="text" placeholder="Search medicines..." />
              <button>
                <i className="fas fa-search"></i>
              </button>
            </div>
            <a href="/login" className="login-btn">
              <i className="fas fa-user"></i> Login
            </a>
            <a href="/cart" className="cart-btn">
              <i className="fas fa-shopping-cart"></i>
              <span className="cart-count">0</span>
            </a>
          </div>
        </div>
        <div className="hamburger">
          <i className="fas fa-bars"></i>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-slider">
          {[
            {
              bg: "/assets/images/hero-bg1.jpg",
              title: (
                <>
                  Your Health, Our <span>Priority</span>
                </>
              ),
              desc: "Get genuine medicines delivered to your doorstep within 24 hours",
              buttons: [
                {
                  href: "#medicines",
                  label: "Shop Now",
                  className: "btn-primary",
                },
                { href: "#", label: "Book Doctor", className: "btn-secondary" },
              ],
            },
            {
              bg: "/assets/images/BannerImage_03_56_036_23_Sep_2024.avif",
              title: (
                <>
                  Up to <span>40% Off</span> on Health Packages
                </>
              ),
              desc: "Complete body checkups starting at just ₹799",
              buttons: [
                { href: "#", label: "View Packages", className: "btn-primary" },
                { href: "#", label: "Learn More", className: "btn-secondary" },
              ],
            },
            {
              bg: "/assets/images/hero-bg3.jpg",
              title: (
                <>
                  Expert <span>Doctors</span> Online 24/7
                </>
              ),
              desc: "Consult with certified doctors from the comfort of your home",
              buttons: [
                {
                  href: "#",
                  label: "Book Consultation",
                  className: "btn-primary",
                },
                {
                  href: "#",
                  label: "Meet Our Doctors",
                  className: "btn-secondary",
                },
              ],
            },
          ].map((slide, idx) => (
            <div
              key={idx}
              className={`slide ${idx === 0 ? "active" : ""}`}
              style={{
                backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('${slide.bg}')`,
              }}
            >
              <div className="hero-content">
                <h1>{slide.title}</h1>
                <p>{slide.desc}</p>
                <div className="hero-buttons">
                  {slide.buttons.map((btn, i) => (
                    <a key={i} href={btn.href} className={btn.className}>
                      {btn.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="slider-dots">
          {[...Array(3)].map((_, idx) => (
            <span
              key={idx}
              className={`dot ${idx === 0 ? "active" : ""}`}
            ></span>
          ))}
        </div>
      </section>

      <section className="quick-categories">
        {[
          { icon: "pills", label: "Medicines" },
          { icon: "flask", label: "Lab Tests" },
          { icon: "user-md", label: "Doctors" },
          { icon: "heartbeat", label: "Health Care" },
          { icon: "prescription-bottle-alt", label: "Wellness" },
        ].map((item, index) => (
          <div className="category" key={index}>
            <div className="icon-circle">
              <i className={`fas fa-${item.icon}`}></i>
            </div>
            <p>{item.label}</p>
          </div>
        ))}
      </section>

      <section className="features">
        <div className="section-header">
          <h2>
            Why Choose <span>Healmind</span>
          </h2>
          <p>We're committed to providing the best healthcare experience</p>
        </div>
        <div className="feature-grid">
          {[
            {
              icon: "shield-alt",
              title: "100% Genuine",
              text: "All medicines are sourced directly from licensed pharmacies and verified for authenticity.",
            },
            {
              icon: "truck-fast",
              title: "Fast Delivery",
              text: "90-minute delivery in metro cities and same-day delivery in most other locations.",
            },
            {
              icon: "indian-rupee-sign",
              title: "Best Prices",
              text: "Guaranteed lowest prices with regular discounts and loyalty rewards.",
            },
            {
              icon: "headset",
              title: "24/7 Support",
              text: "Our healthcare experts are available round the clock to assist you.",
            },
          ].map((feature, idx) => (
            <div className="feature-card" key={idx}>
              <div className="feature-icon">
                <i className={`fas fa-${feature.icon}`}></i>
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </div>
          ))}
        </div>
      </section>
      {/* Medicine Section */}
      <div id="medicines">
        <MedicineSection />
      </div>

      <section className="newsletter">
        <div className="newsletter-content">
          <h2>Stay Updated with Health Tips</h2>
          <p>
            Subscribe to our newsletter for the latest health news and exclusive
            offers
          </p>
          <form className="newsletter-form">
            <input
              type="email"
              placeholder="Enter your email address"
              required
            />
            <button type="submit">Subscribe</button>
          </form>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section about">
            <div className="logo">
              <i className="fas fa-heartbeat logo-icon"></i>
              <span>Healmind</span>
            </div>
            <p>
              Your trusted online pharmacy and healthcare platform providing
              genuine medicines, lab tests, and doctor consultations with care
              and reliability.
            </p>
            <div className="social-links">
              <a href="#" className="social-link" aria-label="Facebook">
                <i className="fab fa-facebook-f"></i>
              </a>
              <a href="#" className="social-link" aria-label="Twitter">
                <i className="fab fa-twitter"></i>
              </a>
              <a href="#" className="social-link" aria-label="Instagram">
                <i className="fab fa-instagram"></i>
              </a>
              <a href="#" className="social-link" aria-label="LinkedIn">
                <i className="fab fa-linkedin-in"></i>
              </a>
            </div>
          </div>

          <div className="footer-section">
            <h3>Quick Links</h3>
            <ul>
              <li>
                <a href="#" className="footer-link">
                  Home
                </a>
              </li>
              <li>
                <a href="#" className="footer-link">
                  Medicines
                </a>
              </li>
              <li>
                <a href="#" className="footer-link">
                  Lab Tests
                </a>
              </li>
              <li>
                <a href="#" className="footer-link">
                  Doctor Consultation
                </a>
              </li>
              <li>
                <a href="#" className="footer-link">
                  Health Articles
                </a>
              </li>
              <li>
                <a href="#" className="footer-link">
                  About Us
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-section">
            <h3>Contact Info</h3>
            <div className="contact-info">
              <p>
                <i className="fas fa-phone"></i> +91 12345 67890
              </p>
              <p>
                <i className="fas fa-envelope"></i> info@healmind.com
              </p>
              <p>
                <i className="fas fa-map-marker-alt"></i> 123 Health Street,
                Patna, Bihar
              </p>
              <p>
                <i className="fas fa-clock"></i> 24/7 Support Available
              </p>
            </div>
          </div>

          <div className="footer-section">
            <h3>Download App</h3>
            <div className="download-app">
              <h4>Get our mobile app</h4>
              <div className="app-buttons">
                <img
                  src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg"
                  alt="Download on App Store"
                  className="app-button"
                  // onClick={() => handleAppDownload("App Store")}
                />
                <img
                  src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png"
                  alt="Get it on Google Play"
                  className="app-button"
                  // onClick={() => handleAppDownload("Google Play Store")}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="payment-methods">
            <i className="fab fa-cc-visa payment-icon" title="Visa"></i>
            <i
              className="fab fa-cc-mastercard payment-icon"
              title="Mastercard"
            ></i>
            <i className="fab fa-cc-paypal payment-icon" title="PayPal"></i>
            <i
              className="fab fa-cc-amazon-pay payment-icon"
              title="Amazon Pay"
            ></i>
            <i
              className="fas fa-rupee-sign payment-icon"
              title="Cash on Delivery"
            ></i>
          </div>
          <p>
            &copy; 2025 Healmind. All Rights Reserved. |{" "}
            <a href="#">Privacy Policy</a> | <a href="#">Terms & Conditions</a>{" "}
            | <a href="#">Refund Policy</a>
          </p>
        </div>
      </footer>

      <div className="chat-notification">Chat feature coming soon! 💬</div>

      <button
        className="fab"
        // onClick={handleFabClick}
        aria-label="Chat with us"
      >
        <i className="fas fa-comment-medical"></i>
      </button>
    </>
  );
};

export default Home;
