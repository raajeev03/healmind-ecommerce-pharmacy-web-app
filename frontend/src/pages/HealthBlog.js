import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/style.css";

const HealthBlog = () => {
  const [blogs, setBlogs] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/blogs")
      .then((res) => res.json())
      .then((data) => setBlogs(data));
  }, []);

  return (
    <section className="blog-section">
      <div className="section-header">
        <h2>
          Health <span>Blog</span>
        </h2>
        <p>Insights and tips from our certified doctors</p>
      </div>
      <div className="blog-grid">
        {blogs.map((blog) => (
          <div className="blog-card" key={blog.id}>
            <div
              className="blog-image"
              style={{ backgroundImage: `url(${blog.image_url})` }}
            />
            <div className="blog-content">
              <h3>{blog.title}</h3>
              <p className="blog-date">
                {new Date(blog.created_at).toDateString()}
              </p>
              <p>{blog.excerpt}</p>
              <Link to={`/blog/${blog.id}`} className="read-more">
                Read More <i className="fas fa-arrow-right"></i>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default HealthBlog;
