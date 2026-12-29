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

    // a product in the cart may have been deleted from the database:
    // drop those lines, tell the customer, and reload the page (no crash)
    const stillThere = cart.filter((item) => byId.has(item.productId));
    if (stillThere.length !== cart.length) {
      req.session.cart = stillThere;
      req.flash("error", "Some items were removed from your cart because they are no longer available.");
      return res.redirect("/cart");
    }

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

// POST /cart/update/:id   (body: qty)
router.post("/update/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const raw = String((req.body || {}).qty ?? "").trim();
    const qty = Number(raw);
    if (raw === "" || !Number.isInteger(qty)) {
      req.flash("error", "Please enter a whole number for the quantity.");
      return res.redirect("/cart");
    }

    const cart = req.session.cart || [];
    const line = cart.find((item) => item.productId === id);
    if (!line) {
      req.flash("error", "That item is not in your cart.");
      return res.redirect("/cart");
    }

    // 0 or less removes the item
    if (qty <= 0) {
      req.session.cart = cart.filter((item) => item !== line);
      req.flash("success", "Item removed from your cart.");
      return res.redirect("/cart");
    }

    // same limits as "add": never more than Q, never more than stock
    const product = mongoose.isValidObjectId(id) ? await Product.findById(id) : null;
    if (!product) {
      req.session.cart = cart.filter((item) => item !== line);
      req.flash("error", "That product is no longer available, so it was removed from your cart.");
      return res.redirect("/cart");
    }
    const { limit, message } = cartLimit(product);
    if (qty > limit) {
      req.flash("error", `Not updated. ${message}`);
      return res.redirect("/cart");
    }

    line.qty = qty;
    req.session.cart = cart;
    req.flash("success", `${product.name} quantity updated to ${qty}.`);
    res.redirect("/cart");
  } catch (err) {
    next(err);
  }
});

// POST /cart/remove/:id
router.post("/remove/:id", (req, res) => {
  const cart = req.session.cart || [];
  req.session.cart = cart.filter((item) => item.productId !== req.params.id); // filter keeps the rest
  req.flash("success", "Item removed from your cart.");
  res.redirect("/cart");
});

// POST /cart/clear
router.post("/clear", (req, res) => {
  req.session.cart = [];
  req.flash("success", "Your cart is now empty.");
  res.redirect("/cart");
});

module.exports = router;
