import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "../styles/style.css";

const BlogDetails = () => {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:5000/api/blogs/${id}`)
      .then((res) => res.json())
      .then((data) => setBlog(data));
  }, [id]);

  if (!blog) return <p>Loading...</p>;

  return (
    <div className="blog-details">
      <h1>{blog.title}</h1>
      <p className="blog-date">{new Date(blog.created_at).toDateString()}</p>
      <img src={blog.image_url} alt="blog" className="blog-detail-image" />
      <p>{blog.content}</p>
    </div>
  );
};

export default BlogDetails;
