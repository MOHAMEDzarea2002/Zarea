const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  image: {
    type: String,
    required: true,
    trim: true,
  },
  alt: {
    type: String,
    trim: true,
    default: "",
  },
});
const category = mongoose.model('Category', categorySchema)
module.exports = category
