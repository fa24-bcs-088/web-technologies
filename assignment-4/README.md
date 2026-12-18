# Assignment 4: Diners (real backend)

Same reference site as Assignment 2: **Diners** (https://diners.com.pk/).

The frontend from Assignment 3 now talks to a real REST API (Node.js + Express + MongoDB) instead of reading `products.json`.

## Features

- `GET /api/products` and `GET /api/products/:id` read products from MongoDB.
- `POST /api/auth/register` and `POST /api/auth/login` create accounts (passwords hashed with bcrypt) and return a JWT.
- `POST /api/orders` is protected: only a logged-in user can place an order. The server recalculates prices from the database and stores the order against the user.
- `login.html` and `register.html` are new; the header shows Login / Logout.
- Checkout needs a login and sends the cart to the API.

## How to run

See [`server/README.md`](server/README.md). In short:

```
cd server
npm install
cp .env.example .env      # set JWT_SECRET
npm run seed              # loads the 8 products into MongoDB
npm start                 # then open http://localhost:3000
```

Open the site through `http://localhost:3000` (the Express server also serves the HTML files).
