require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Product = require("./models/Product");
const { P } = require("./config/constants");

const PLACEHOLDER = "/images/placeholder.svg";

const products = [
  {
    name: "Classic White Shirt",
    price: 4500,
    category: "Clothing",
    image: "https://images.unsplash.com/photo-1621072156002-e2fccdc0b176?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    description: "A crisp cotton shirt with a regular fit and button-down collar. Easy to wear to the office or for a weekend out. Machine washable.",
    stock: 25,
  },
  {
    name: "Slim Fit Chinos",
    price: 5200,
    category: "Clothing",
    image: "https://images.unsplash.com/photo-1666358776109-d71f69a08ce2?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    description: "Soft stretch chinos with a slim cut. Smart enough for work and comfortable for the weekend.",
    stock: 18,
  },
  {
    name: "Leather Loafers",
    price: 8900,
    category: "Footwear",
    image: "https://images.unsplash.com/photo-1675947258177-aa8120ddefa3?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    description: "Hand-finished leather loafers with a cushioned sole for all-day comfort.",
    stock: 12,
  },
  {
    name: "Denim Jacket",
    price: 9500,
    category: "Winterwear",
    image: "https://images.unsplash.com/photo-1611312449408-fcece27cdbb7?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    description: "A classic mid-wash denim jacket with a corduroy collar. Layer it over anything.",
    stock: 8,
  },
  {
    name: "Printed Kurta",
    price: 3800,
    category: "Clothing",
    image: "https://plus.unsplash.com/premium_photo-1691030254926-b000af5937b3?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    description: "A light cotton kurta with a subtle print, perfect for festive days and everyday wear.",
    stock: 4, // low stock on purpose: lower than Q, handy for testing the stock limit
  },
  {
    name: "Casual Sneakers",
    price: 6700,
    category: "Footwear",
    image: "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    description: "Lightweight everyday sneakers with a flexible sole and breathable upper.",
    stock: 20,
  },
  {
    name: "Wool Sweater",
    price: 7300,
    category: "Winterwear",
    image: "https://images.unsplash.com/photo-1773747310662-e7cc9e681226?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    description: "A warm wool-blend sweater with a relaxed fit. Ideal for cold evenings.",
    stock: 10,
  },
  {
    name: "Leather Belt",
    price: 2400,
    category: "Accessories",
    image: "https://plus.unsplash.com/premium_photo-1726769202190-ad2a3f2f360b?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    description: "A full-grain leather belt with a brushed metal buckle.",
    stock: 30,
  },
  {
    name: "Cotton Polo T-Shirt",
    price: 2900,
    category: "Clothing",
    image: PLACEHOLDER, // replace with your own image URL if you like
    description: "A soft piqué cotton polo with a ribbed collar. Easy to dress up or down.",
    stock: 40,
  },
  {
    name: "Leather Wallet",
    price: 3200,
    category: "Accessories",
    image: PLACEHOLDER,
    description: "A slim bifold wallet in full-grain leather with six card slots and a coin pocket.",
    stock: 15,
  },
  {
    name: "Aviator Sunglasses",
    price: 3600,
    category: "Accessories",
    image: PLACEHOLDER,
    description: "Lightweight metal-frame aviators with UV400 lenses.",
    stock: 0, // out of stock on purpose: handy for testing "Out of stock"
  },
];

async function seed() {
  await connectDB();
  // delete everything first, so running the script twice never creates duplicates
  await Product.deleteMany({});
  const created = await Product.insertMany(products);
  console.log(`Seeded ${created.length} products (P = ${P}).`);
  if (created.length !== P) console.warn(`Warning: expected exactly ${P} products.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seeding failed:", err.message);
  process.exit(1);
});
