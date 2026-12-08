const multer = require('multer');
const category = require('../models/category.model');

// initialize storage
const storage = multer.memoryStorage()

// multer
const upload = multer({ storage })

const uploadImage = upload.fields([
  { name: "mainImage", maxCount: 1 },
  { name: "gallery", maxCount: 3 },
])

// one image category 
const uploadCategoryImage = upload.single("image")

module.exports = { uploadImage, uploadCategoryImage }
