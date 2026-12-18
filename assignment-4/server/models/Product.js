const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  // numeric id kept from Assignment 3 so product.html?id=1 still works
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  image: String,
  description: String,
  sizes: [{ _id: false, label: String, dimensions: String }],
});

// hide Mongo internals from API responses
productSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("Product", productSchema);
