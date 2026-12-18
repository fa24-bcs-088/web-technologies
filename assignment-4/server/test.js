// Quick end-to-end check of the API. Start the server first (npm start), then: npm test
const BASE = process.env.BASE || "http://localhost:3000";
let passed = 0, failed = 0;

async function call(method, path, body, token) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
}

function check(label, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${label} ${extra}`);
  cond ? passed++ : failed++;
}

(async () => {
  const email = `test${Date.now()}@example.com`;
  const shipping = { name: "Ali Khan", email, phone: "0300-1234567", address: "House 5, Street 2, Lahore" };
  let r;

  r = await call("GET", "/api/products");
  check("GET /api/products -> 200 with list", r.status === 200 && r.data.length === 8, `(${r.status}, ${r.data.length} products)`);
  r = await call("GET", "/api/products/1");
  check("GET /api/products/1 -> 200", r.status === 200 && r.data.name === "Classic White Shirt", `(${r.data.name})`);
  r = await call("GET", "/api/products/999");
  check("GET /api/products/999 -> 404", r.status === 404);
  r = await call("GET", "/api/products/abc");
  check("GET /api/products/abc -> 400", r.status === 400);
  r = await call("GET", "/api/nothing");
  check("Unknown API route -> 404", r.status === 404);

  r = await call("POST", "/api/auth/register", { name: "Ali Khan", email: "bad", password: "123" });
  check("Register with bad data -> 400", r.status === 400, JSON.stringify(r.data.errors));
  r = await call("POST", "/api/auth/register", { name: "Ali Khan", email, password: "secret123" });
  check("Register -> 201 + token", r.status === 201 && !!r.data.token);
  const token = r.data.token;
  r = await call("POST", "/api/auth/register", { name: "Ali Khan", email, password: "secret123" });
  check("Register duplicate email -> 409", r.status === 409);

  r = await call("POST", "/api/auth/login", { email, password: "wrongpass" });
  check("Login wrong password -> 401", r.status === 401);
  r = await call("POST", "/api/auth/login", { email });
  check("Login missing password -> 400", r.status === 400);
  r = await call("POST", "/api/auth/login", { email, password: "secret123" });
  check("Login -> 200 + token", r.status === 200 && !!r.data.token);
  const token2 = r.data.token;

  r = await call("POST", "/api/orders", { items: [{ id: 1, size: "M", qty: 1 }], shipping });
  check("POST /api/orders without token -> 401", r.status === 401);
  r = await call("POST", "/api/orders", { items: [{ id: 1, size: "M", qty: 1 }], shipping }, "garbage");
  check("POST /api/orders with bad token -> 401", r.status === 401);
  r = await call("POST", "/api/orders", { items: [], shipping }, token2);
  check("POST /api/orders empty cart -> 400", r.status === 400);
  r = await call("POST", "/api/orders", { items: [{ id: 1, size: "M", qty: 1 }], shipping: { ...shipping, phone: "123" } }, token2);
  check("POST /api/orders bad phone -> 400", r.status === 400);
  r = await call("POST", "/api/orders", { items: [{ id: 1, size: "XXL", qty: 1 }], shipping }, token2);
  check("POST /api/orders invalid size -> 400", r.status === 400);
  r = await call("POST", "/api/orders", { items: [{ id: 1, size: "M", qty: 2, price: 1 }, { id: 3, size: "EU 42", qty: 1 }], shipping }, token2);
  check("POST /api/orders -> 201, total computed by server", r.status === 201 && r.data.total === 4500 * 2 + 8900, `(total Rs. ${r.data.total})`);
  r = await call("GET", "/api/orders", null, token2);
  check("GET /api/orders -> 200, my orders", r.status === 200 && r.data.length === 1);
  r = await call("GET", "/api/auth/me", null, token2);
  check("GET /api/auth/me -> 200", r.status === 200 && r.data.user.email === email);

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
