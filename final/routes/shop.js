const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

// styled 404 page for a missing product
function productNotFound(res) {
  return res.status(404).render("404", {
    title: "Product not found",
    heading: "Product not found",
    message: "Sorry, we could not find that product. It may have been removed.",
  });
}

// GET /  -> home page with every product from the database
router.get("/", async (req, res, next) => {
  try {
    const products = await Product.find().sort({ _id: 1 });
    res.render("index", { title: "Home", products });
  } catch (err) {
    next(err);
  }
});

// GET /products/:id  -> one product
router.get("/products/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    // an invalid id such as "abc" must not reach findById (it would throw a CastError)
    if (!mongoose.isValidObjectId(id)) return productNotFound(res);

    const product = await Product.findById(id);
    if (!product) return productNotFound(res); // valid id, but no such product

    res.render("product", { title: product.name, product });
  } catch (err) {
    if (err.name === "CastError") return productNotFound(res);
    next(err);
  }
});

module.exports = router;
