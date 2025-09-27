import { db } from "../db.js";

export const getBlogs = (req, res) => {
  const q = "SELECT * FROM blogs ORDER BY created_at DESC";
  db.query(q, (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
};

export const getBlogById = (req, res) => {
  const q = "SELECT * FROM blogs WHERE id = ?";
  db.query(q, [req.params.id], (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data[0]);
  });
};

export const addBlog = (req, res) => {
  const { doctor_id, title, image_url, excerpt, content } = req.body;
  const q =
    "INSERT INTO blogs (doctor_id, title, image_url, excerpt, content) VALUES (?)";
  const values = [doctor_id, title, image_url, excerpt, content];
  db.query(q, [values], (err) => {
    if (err) return res.status(500).json(err);
    res.json("Blog posted successfully");
  });
};
