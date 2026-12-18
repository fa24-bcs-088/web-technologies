const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        _id: false,
        productId: Number,
        name: String,
        size: String,
        price: Number, // price at the time of purchase
        qty: Number,
      },
    ],
    total: { type: Number, required: true },
    shipping: { name: String, email: String, phone: String, address: String },
    status: { type: String, default: "pending" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
