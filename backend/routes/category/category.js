const express = require("express");
const router = express.Router();

const { verifyToken } = require("../../middleware/auth.middleware");
const { verifyAdmin } = require("../../middleware/admin.middleware");
const { uploadCategoryImage } = require("../../middleware/upload");
const {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} = require("../../controllers/category.controller");

// ---- all ----
router.get("/", getAllCategories);
router.get("/:id", getCategoryById);

// ----admin ----
router.post("/", verifyToken, verifyAdmin, uploadCategoryImage, createCategory);
router.put("/:id", verifyToken, verifyAdmin, uploadCategoryImage, updateCategory);
router.delete("/:id", verifyToken, verifyAdmin, deleteCategory);

module.exports = router;
