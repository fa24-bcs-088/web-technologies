# CSC336 Lab Final - Diners (Express + EJS + MongoDB)

**Name:** Muhammad Zulqarnain Lone
**Roll number:** FA24-BCS-088 (Section A)
**Same reference site as Assignment 2:** Diners (https://diners.com.pk/) - same header, footer, cards, banner and Bootstrap styling.

## My personal numbers

| Symbol | Rule | Value |
|---|---|---|
| N | last two digits of roll number | **88** |
| P | (N mod 5) + 8 - products to seed | **11** |
| Q | (N mod 5) + 3 - largest quantity of one product in a cart | **6** |
| T | N x 100 - free shipping from this subtotal | **Rs. 8,800** |

All of these are defined in one place: `config/constants.js`.

## How to run

Requirements: Node.js 18 or newer and a running MongoDB (local MongoDB Community Server, or MongoDB Atlas).

1. `cd final`
2. `npm install`
3. Copy `.env.example` to `.env` and fill in the values:

   | Variable | Meaning |
   |---|---|
   | `MONGO_URI` | MongoDB connection string, e.g. `mongodb://127.0.0.1:27017/diners_final` |
   | `SESSION_SECRET` | any long random string (signs the session cookie) |
   | `PORT` | optional, defaults to 3000 |

4. `npm run seed` - deletes all products and inserts exactly 11 (safe to run again and again)
5. `npm start` - open http://localhost:3000

## Routes

| Route | What it does |
|---|---|
| `GET /` | Home page: banner and all products from MongoDB (or "No products available") |
| `GET /products/:id` | Product page; styled 404 for an invalid or unknown id |
| `GET /cart` | Cart page: items, subtotal, shipping, grand total (one `$in` query) |
| `POST /cart/add/:id` | Add to cart (checks product exists, in stock, limit Q and stock), flash message, redirect |
| `POST /cart/update/:id` | Change quantity (same limits; 0 or less removes the item) |
| `POST /cart/remove/:id` | Remove one item |
| `POST /cart/clear` | Empty the cart |
| any other URL | Styled 404 page (error-handling middleware shows a generic 500 page) |

## Middleware (in the order a request meets it)

1. `middleware/requestLogger.js` - prints method, URL, status and time in ms when the response finishes
2. `express.static` - serves `public/`
3. `express.urlencoded` - reads form data
4. `express-session` - server-side session (httpOnly, SameSite=Lax, 1 hour) holding `req.session.cart`
5. `connect-flash` - one-time messages
6. `middleware/setLocals.js` - sets `res.locals.cartCount` and `res.locals.flash` for every view
7. routes, then the catch-all 404, then the 4-parameter error handler

## Files I changed (compared with the baseline copy of Assignment 2)

Converted / moved:
- `index.html` -> `views/index.ejs` (header and footer moved to partials, product cards now a loop)
- `product.html` -> `views/product.ejs`
- `style.css` -> `public/style.css` (two small additions: flash messages, cart thumbnail)

New files:
- `app.js`, `seed.js`, `package.json`, `.gitignore`, `.env.example`, `README.md`
- `config/constants.js`, `config/db.js`
- `models/Product.js`
- `routes/shop.js`, `routes/cart.js`
- `middleware/requestLogger.js`, `middleware/setLocals.js`
- `views/cart.ejs`, `views/404.ejs`, `views/500.ejs`
- `views/partials/header.ejs`, `views/partials/footer.ejs`, `views/partials/product-card.ejs`
- `public/images/placeholder.svg`

## AI tools used

Claude (Anthropic). I tested and can explain every file.
