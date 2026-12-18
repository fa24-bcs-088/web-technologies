# Diners server

Node.js + Express + MongoDB (Mongoose).

## Requirements

- Node.js 18+
- MongoDB running locally (default `mongodb://127.0.0.1:27017`), or a MongoDB Atlas connection string.
  Database name: `diners`. Collections (created automatically): `products`, `users`, `orders`.

## Run

```
npm install
cp .env.example .env     # then edit JWT_SECRET (any long random string)
npm run seed             # fills the products collection from data/products.json
npm start                # http://localhost:3000
npm test                 # optional: end-to-end API check (server must be running)
```

`.env` values: `PORT`, `MONGODB_URI`, `JWT_SECRET`.

## API

| Method | Route | Auth | Success | Errors |
|---|---|---|---|---|
| GET | `/api/products` | no | 200 | |
| GET | `/api/products/:id` | no | 200 | 400 bad id, 404 not found |
| POST | `/api/auth/register` | no | 201 `{token,user}` | 400 validation, 409 email taken |
| POST | `/api/auth/login` | no | 200 `{token,user}` | 400 missing fields, 401 wrong credentials |
| GET | `/api/auth/me` | yes | 200 | 401 |
| POST | `/api/orders` | yes | 201 order | 400 validation, 401 not logged in |
| GET | `/api/orders` | yes | 200 your orders | 401 |

Protected routes need the header `Authorization: Bearer <token>`.

Order body: `{ "items": [{ "id": 1, "size": "M", "qty": 2 }], "shipping": { "name", "email", "phone", "address" } }`

## Structure

- `middleware/logger.js` - custom request logger (method, URL, status, time)
- `middleware/auth.js` - custom JWT check used by the protected routes
- `middleware/errors.js` - API 404 and central error handler
- `models/` - Mongoose schemas (User, Product, Order)
- `routes/` - products, auth, orders
