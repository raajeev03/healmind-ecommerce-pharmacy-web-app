import React, { useState } from "react";

const AddBlog = () => {
  const [form, setForm] = useState({
    doctor_id: "", // or use token-based session to extract ID
    title: "",
    image_url: "",
    excerpt: "",
    content: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch("http://localhost:5000/api/blogs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    alert(data);
  };

  return (
    <form className="add-blog-form" onSubmit={handleSubmit}>
      <h2>Post a New Blog</h2>
      <input
        type="text"
        placeholder="Doctor ID"
        onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
        required
      />
      <input
        type="text"
        placeholder="Title"
        onChange={(e) => setForm({ ...form, title: e.target.value })}
        required
      />
      <input
        type="text"
        placeholder="Image URL"
        onChange={(e) => setForm({ ...form, image_url: e.target.value })}
        required
      />
      <textarea
        placeholder="Excerpt"
        onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
        required
      />
      <textarea
        placeholder="Full Content"
        onChange={(e) => setForm({ ...form, content: e.target.value })}
        required
      />
      <button type="submit">Post Blog</button>
    </form>
  );
};

export default AddBlog;
