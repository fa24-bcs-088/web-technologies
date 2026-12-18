// Loads data/products.json into MongoDB:  npm run seed
require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");
const products = require("./data/products.json");

(async () => {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/diners");
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log(`Seeded ${products.length} products.`);
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
