const mongoose = require("mongoose");

const CATEGORIES = ["Clothing", "Footwear", "Winterwear", "Accessories"];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, enum: CATEGORIES },
    image: { type: String },
    description: { type: String },
    stock: { type: Number, min: 0, default: 10 },
  },
  { timestamps: true } // adds createdAt and updatedAt
);

const Product = mongoose.model("Product", productSchema);
Product.CATEGORIES = CATEGORIES;

module.exports = Product;
