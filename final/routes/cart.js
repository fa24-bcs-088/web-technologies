const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { Q, T, SHIPPING_FEE } = require("../config/constants");

const router = express.Router();

// Only redirect to a path on THIS site (like "/#products"), never to another website.
function safeReturn(value) {
  return typeof value === "string" && /^\/(?!\/)[^\s\\]*$/.test(value) ? value : "/";
}

// The most of one product a cart may hold: never more than Q, never more than stock.
// The message names the limit, so the customer knows why.
function cartLimit(product) {
  const limit = Math.min(Q, product.stock);
  const reason = product.stock < Q ? `only ${product.stock} in stock` : `maximum ${Q} per product`;
  return {
    limit,
    message: `${product.name}: you can have at most ${limit} in your cart (${reason}).`,
  };
}

// GET /cart  -> show the cart
router.get("/", async (req, res, next) => {
  try {
    const cart = req.session.cart || [];

    // ONE database query for every product in the cart, using $in
    const products = cart.length
      ? await Product.find({ _id: { $in: cart.map((item) => item.productId) } })
      : [];
    const byId = new Map(products.map((p) => [String(p._id), p]));

    // one row per cart line (map), then the totals (reduce)
    const items = cart.map((item) => {
      const product = byId.get(item.productId);
      return { product, qty: item.qty, lineTotal: product.price * item.qty };
    });
    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const shipping = items.length === 0 || subtotal >= T ? 0 : SHIPPING_FEE;
    const grandTotal = subtotal + shipping;
    const remaining = Math.max(0, T - subtotal); // how much more for free shipping

    res.render("cart", { title: "Cart", items, subtotal, shipping, grandTotal, remaining, freeFrom: T });
  } catch (err) {
    next(err);
  }
});

// POST /cart/add/:id   (body: qty optional, returnTo optional)
router.post("/add/:id", async (req, res, next) => {
  const body = req.body || {};
  const back = safeReturn(body.returnTo);
  try {
    const { id } = req.params;

    // 1. the product must exist
    const product = mongoose.isValidObjectId(id) ? await Product.findById(id) : null;
    if (!product) {
      req.flash("error", "That product does not exist.");
      return res.redirect(back);
    }

    // 2. it must be in stock
    if (product.stock < 1) {
      req.flash("error", `${product.name} is out of stock.`);
      return res.redirect(back);
    }

    // 3. quantity: the cards send nothing (= 1), the product page sends a number
    const qty = body.qty === undefined ? 1 : Number(body.qty);
    if (!Number.isInteger(qty) || qty < 1) {
      req.flash("error", "Quantity must be a whole number, at least 1.");
      return res.redirect(back);
    }

    // 4. the limit: the quantity already in the cart counts too
    const cart = req.session.cart || [];
    const productId = String(product._id);
    const line = cart.find((item) => item.productId === productId);
    const newQty = (line ? line.qty : 0) + qty;
    const { limit, message } = cartLimit(product);
    if (newQty > limit) {
      req.flash("error", `Not added. ${message}`); // nothing is added
      return res.redirect(back);
    }

    // 5. save in the server-side session
    if (line) line.qty = newQty;
    else cart.push({ productId, qty });
    req.session.cart = cart;

    req.flash("success", `${product.name} added to cart`);
    res.redirect(back); // post / redirect / get
  } catch (err) {
    next(err);
  }
});

module.exports = router;
