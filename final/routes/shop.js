const express = require("express");
const router = express.Router();

// TEMPORARY (Task 1): real data from MongoDB arrives in Task 3
router.get("/", (req, res) => {
  res.render("index", { title: "Home" });
});

router.get("/products/:id", (req, res) => {
  const product = { name: "Sample product", price: 0, description: "Data arrives in Task 3." };
  res.render("product", { title: product.name, product });
});

module.exports = router;
