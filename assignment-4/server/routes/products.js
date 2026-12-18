const express = require("express");
const Product = require("../models/Product");

const router = express.Router();

// GET /api/products - list all products
router.get("/", async (req, res, next) => {
  try {
    const products = await Product.find().sort({ id: 1 });
    res.status(200).json(products);
  } catch (e) {
    next(e);
  }
});

// GET /api/products/:id - one product
router.get("/:id", async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(400).json({ error: "Product id must be a number." });
    }
    const product = await Product.findOne({ id: Number(req.params.id) });
    if (!product) return res.status(404).json({ error: "Product not found." });
    res.status(200).json(product);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
