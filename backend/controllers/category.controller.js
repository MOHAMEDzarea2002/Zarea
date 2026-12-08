const category = require("../models/category.model");
const Product = require("../models/product.model");
const { uploadCloudinary } = require("../services/upload.service");
// Controller functions for category operations
exports.getAllCategories = async (req, res) => {
  try {
    const categories = await category.find();
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getCategoryById = async (req, res) => {
  try {
    const categories = await category.findById(req.params.id);
    if(!categories) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ message: 'internal server error' });
  }
};

exports.createCategory = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Category image is required" });
    }

    const image = await uploadCloudinary(req.file.buffer);

    // ناخد الحقول المسموحة بس
    const created = await category.create({
      name: req.body.name,
      alt: req.body.alt,
      image,
    });

    res.status(201).json({ success: true, data: created });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Invalid category data" });
    }
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const update = {};
    if (req.body.name !== undefined) update.name = req.body.name;
    if (req.body.alt !== undefined) update.alt = req.body.alt;

    // الصورة اختيارية في التعديل
    if (req.file) {
      update.image = await uploadCloudinary(req.file.buffer);
    }

    const updated = await category.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: "Invalid category data" });
    }
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const hasProducts = await Product.exists({ category: req.params.id });
    if (hasProducts) {
      return res.status(409).json({
        message: "This category has products. Move or delete them first.",
      });
    }

    const deleted = await category.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.status(204).send();
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};
