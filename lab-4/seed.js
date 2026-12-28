const { MongoClient } = require('mongodb');

const client = new MongoClient(process.env.MONGO_URL || 'mongodb://127.0.0.1:27017');

const products = [
  { id: 1, name: 'Wireless Mouse', category: 'Electronics', price: 1800 },
  { id: 2, name: 'Mechanical Keyboard', category: 'Electronics', price: 7500 },
  { id: 3, name: 'Notebook (A4)', category: 'Stationery', price: 250 },
  { id: 4, name: 'Water Bottle', category: 'Accessories', price: 900 },
  { id: 5, name: 'Laptop Backpack', category: 'Accessories', price: 4200 },
];

async function seed() {
  try {
    const collection = client.db('lab4').collection('products');
    await collection.deleteMany({}); // safe to run again without duplicates
    await collection.insertMany(products);
    console.log(`Inserted ${products.length} products`);
  } finally {
    await client.close();
  }
}

seed().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exitCode = 1;
});
