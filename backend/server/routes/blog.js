import express from "express";
import {
  getBlogs,
  getBlogById,
  addBlog,
} from "../controllers/blogController.js";

const router = express.Router();

router.get("/", getBlogs);
router.get("/:id", getBlogById);
router.post("/", addBlog); // only doctors

export default router;
