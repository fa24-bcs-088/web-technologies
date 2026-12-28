const express = require('express');
const path = require('path');
const { MongoClient } = require('mongodb');

const app = express();
const PORT = process.env.PORT || 3000;

const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017';
const client = new MongoClient(MONGO_URL);
const collection = client.db('lab4').collection('products');

// Serves the HTML page from the same origin, so no CORS setup is needed
app.use(express.static(path.join(__dirname, 'public')));

// The one API route
app.get('/api/products', async (req, res) => {
  try {
    const products = await collection.find({}, { projection: { _id: 0 } }).sort({ id: 1 }).toArray();
    res.status(200).json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not read products' });
  }
});

async function start() {
  await client.connect();
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
}

start().catch((err) => {
  console.error('Could not connect to MongoDB:', err.message);
  process.exit(1);
});
