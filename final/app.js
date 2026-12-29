require("dotenv").config({ quiet: true });
const path = require("path");
const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");
const connectDB = require("./config/db");
const { Q } = require("./config/constants");
const requestLogger = require("./middleware/requestLogger");
const setLocals = require("./middleware/setLocals");

if (!process.env.SESSION_SECRET) {
  console.error("SESSION_SECRET is missing. Add it to your .env file (see .env.example).");
  process.exit(1);
}

const app = express();

// ---------- Task 1: EJS views ----------
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Task 3 / 4: values every view can use
app.locals.maxQty = Q; // shown on the product page
app.locals.formatPrice = (n) =>
  "Rs. " + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); // 4500 -> "Rs. 4,500.00"

// ---------- Middleware (the ORDER matters: a request passes through them top to bottom) ----------
app.use(requestLogger); //                              Task 7: log every request (first, so CSS/images are logged too)
app.use(express.static(path.join(__dirname, "public"))); // Task 1: css, images
app.use(express.urlencoded({ extended: false })); //      Task 4: read <form> data into req.body
app.use(
  session({
    //                                                  Task 4: server-side session
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true, // JavaScript in the browser cannot read the cookie
      sameSite: "lax",
      maxAge: 60 * 60 * 1000, // one hour
    },
  })
);
app.use(flash()); //                                    Task 4: one-time messages (needs the session)
app.use(setLocals); //                                  Task 7: cartCount + flash for every view

// ---------- Routes ----------
app.use("/", require("./routes/shop")); //               Task 1 + 3: home, product page
app.use("/cart", require("./routes/cart")); //           Task 4 - 6: cart

// ---------- Task 3: errors (always last) ----------
// catch-all 404 for unknown URLs
app.use((req, res) => {
  res.status(404).render("404", {
    title: "Page not found",
    heading: "Page not found",
    message: "Sorry, the page you asked for does not exist.",
  });
});

// error-handling middleware: four parameters
app.use((err, req, res, next) => {
  console.error(err); // technical details stay on the server
  if (res.headersSent) return next(err);
  res.status(500).render("500", { title: "Something went wrong" });
});

// ---------- Task 2: connect to MongoDB first, then start listening ----------
const PORT = process.env.PORT || 3000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});
