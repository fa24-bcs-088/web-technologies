const express = require("express");
const Product = require("../models/Product");
const Order = require("../models/Order");
const requireAuth = require("../middleware/auth");
const rules = require("../middleware/validators");

const router = express.Router();

// every order route needs a logged-in user
router.use(requireAuth);

// POST /api/orders
// body: { items: [{ id, size, qty }], shipping: { name, email, phone, address } }
router.post("/", async (req, res, next) => {
  try {
    const { items, shipping } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Cart is empty." });
    }
    const s = shipping || {};
    const errors = {};
    if (typeof s.name !== "string" || !rules.name.test(s.name.trim())) errors.name = "Invalid name.";
    if (typeof s.email !== "string" || !rules.email.test(s.email.trim())) errors.email = "Invalid email.";
    if (typeof s.phone !== "string" || !rules.phone.test(s.phone.trim())) errors.phone = "Invalid phone.";
    if (typeof s.address !== "string" || !rules.address.test(s.address.trim())) errors.address = "Invalid address.";
    if (Object.keys(errors).length) {
      return res.status(400).json({ error: "Validation failed.", errors });
    }

    // never trust prices from the client: look every product up in the database
    const ids = [...new Set(items.map((i) => Number(i.id)))];
    const products = await Product.find({ id: { $in: ids } });
    const byId = new Map(products.map((p) => [p.id, p]));

    const orderItems = [];
    for (const item of items) {
      const p = byId.get(Number(item.id));
      const qty = Number(item.qty);
      if (!p) return res.status(400).json({ error: `Unknown product id: ${item.id}` });
      if (!p.sizes.some((sz) => sz.label === item.size)) {
        return res.status(400).json({ error: `Invalid size "${item.size}" for ${p.name}.` });
      }
      if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
        return res.status(400).json({ error: `Invalid quantity for ${p.name}.` });
      }
      orderItems.push({ productId: p.id, name: p.name, size: item.size, price: p.price, qty });
    }

    const total = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);
    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      total,
      shipping: {
        name: s.name.trim(),
        email: s.email.trim(),
        phone: s.phone.trim(),
        address: s.address.trim(),
      },
    });
    res.status(201).json(order);
  } catch (e) {
    next(e);
  }
});

// GET /api/orders - the logged-in user's own orders
router.get("/", async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
