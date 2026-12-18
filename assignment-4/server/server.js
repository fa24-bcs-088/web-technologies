require("dotenv").config();
const connectDB = require("./config/db");

if (!process.env.JWT_SECRET) {
  console.error("Missing JWT_SECRET. Copy .env.example to .env and set it.");
  process.exit(1);
}

const app = require("./app");
const PORT = process.env.PORT || 3000;

connectDB(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/diners")
  .then(() => app.listen(PORT, () => console.log(`Diners running at http://localhost:${PORT}`)))
  .catch((err) => {
    console.error("Could not connect to MongoDB:", err.message);
    process.exit(1);
  });
