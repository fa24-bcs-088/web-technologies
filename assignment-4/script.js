// ---------- Shared helpers (every page) ----------
// The cart is an array of { id, size, qty } kept in localStorage so it survives
// moving between pages. Products and orders now come from the real REST API.

var API = ""; // same origin as the Express server that serves these pages

function getCart() {
  try {
    var cart = JSON.parse(localStorage.getItem("cart")) || [];
    return cart.filter(function (item) {
      return item.size;
    });
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  var count = getCart().reduce(function (sum, item) {
    return sum + item.qty;
  }, 0);
  var el = document.getElementById("cart-count");
  if (el) el.textContent = count;
}

function addToCart(id, size, qty) {
  var cart = getCart();
  var existing = cart.find(function (item) {
    return item.id === id && item.size === size;
  });
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: id, size: size, qty: qty });
  }
  saveCart(cart);
}

function formatPrice(n) {
  return "Rs. " + n.toLocaleString("en-US");
}

// product data comes from the database, so escape it before using innerHTML
function esc(str) {
  return String(str).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

var SERVER_DOWN =
  "Could not reach the server. Start it with `npm start` in the server folder and open http://localhost:3000.";

// ---------- Auth helpers (token is kept in localStorage) ----------
function getToken() {
  return localStorage.getItem("token");
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch (e) {
    return null;
  }
}

function setSession(data) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));
}

function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

// fetch wrapper: sends JSON, attaches the token, returns { status, data }
function api(path, options) {
  options = options || {};
  var headers = { "Content-Type": "application/json" };
  if (getToken()) headers.Authorization = "Bearer " + getToken();
  return fetch(API + path, {
    method: options.method || "GET",
    headers: headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  }).then(function (res) {
    return res
      .json()
      .catch(function () {
        return {};
      })
      .then(function (data) {
        if (res.status === 401 && getToken()) clearSession(); // expired token
        return { status: res.status, ok: res.ok, data: data };
      });
  });
}

function loadProducts() {
  return api("/api/products").then(function (r) {
    if (!r.ok) throw new Error("bad response");
    return r.data;
  });
}

// header button: "Login" or "Logout (name)"
function updateAuthLink() {
  var link = document.getElementById("auth-link");
  if (!link) return;
  var user = getUser();
  if (user && getToken()) {
    link.textContent = "Logout (" + user.name.split(" ")[0] + ")";
    link.href = "#";
    link.onclick = function (e) {
      e.preventDefault();
      clearSession();
      window.location.href = "index.html";
    };
  } else {
    link.textContent = "Login";
    link.href = "login.html";
    link.onclick = null;
  }
}

function sizeOptions(p) {
  return p.sizes
    .map(function (s) {
      return `<option value="${esc(s.label)}">${esc(s.label)}</option>`;
    })
    .join("");
}

updateCartCount();
updateAuthLink();

// ---------- Home page: product grid from GET /api/products ----------
var grid = document.getElementById("product-grid");
if (grid) {
  loadProducts()
    .then(function (products) {
      grid.innerHTML = products
        .map(function (p) {
          return `
        <div class="col">
          <div class="card h-100">
            <a href="product.html?id=${p.id}">
              <img src="${esc(p.image)}" class="card-img-top" alt="${esc(p.name)}" />
            </a>
            <div class="card-body d-flex flex-column">
              <h5 class="card-title">${esc(p.name)}</h5>
              <p class="card-text fw-bold">${formatPrice(p.price)}</p>
              <select class="form-select form-select-sm mb-2 size-select" data-id="${p.id}">
                ${sizeOptions(p)}
              </select>
              <button class="btn btn-dark mt-auto add-btn" data-id="${p.id}">Add to Cart</button>
            </div>
          </div>
        </div>`;
        })
        .join("");
    })
    .catch(function () {
      grid.innerHTML = "<p>" + SERVER_DOWN + "</p>";
    });

  grid.addEventListener("click", function (e) {
    if (e.target.classList.contains("add-btn")) {
      var card = e.target.closest(".card");
      var size = card.querySelector(".size-select").value;
      addToCart(Number(e.target.dataset.id), size, 1);
    }
  });
}

// ---------- Product page: GET /api/products/:id ----------
var detail = document.getElementById("product-detail");
if (detail) {
  var id = Number(new URLSearchParams(window.location.search).get("id")) || 1;

  api("/api/products/" + id)
    .then(function (r) {
      if (r.status === 404) {
        detail.innerHTML = "<p>Product not found.</p>";
        return;
      }
      if (!r.ok) throw new Error("bad response");
      var p = r.data;
      document.title = "Diners - " + p.name;

      var sizeRows = p.sizes
        .map(function (s) {
          return `<tr><td>${esc(s.label)}</td><td>${esc(s.dimensions)}</td></tr>`;
        })
        .join("");

      detail.innerHTML = `
        <div class="col-12 col-md-6">
          <img src="${esc(p.image)}" class="img-fluid rounded" alt="${esc(p.name)}" />
        </div>
        <div class="col-12 col-md-6">
          <h1>${esc(p.name)}</h1>
          <p class="fs-3 fw-bold">${formatPrice(p.price)}</p>
          <p>${esc(p.description)}</p>

          <div class="mb-3" style="max-width: 200px">
            <label for="size" class="form-label">Size</label>
            <select id="size" class="form-select">${sizeOptions(p)}</select>
          </div>

          <h6>Size guide</h6>
          <div class="table-responsive">
            <table class="table table-sm">
              <thead><tr><th>Size</th><th>Dimensions</th></tr></thead>
              <tbody>${sizeRows}</tbody>
            </table>
          </div>

          <div class="mb-3" style="max-width: 120px">
            <label for="qty" class="form-label">Quantity</label>
            <input type="number" id="qty" class="form-control" value="1" min="1" />
          </div>
          <button class="btn btn-dark btn-lg" id="add-detail">Add to Cart</button>
        </div>`;

      document
        .getElementById("add-detail")
        .addEventListener("click", function () {
          var qty = parseInt(document.getElementById("qty").value, 10);
          if (!qty || qty < 1) qty = 1;
          addToCart(p.id, document.getElementById("size").value, qty);
        });
    })
    .catch(function () {
      detail.innerHTML = "<p>" + SERVER_DOWN + "</p>";
    });
}

// ---------- Cart page ----------
var cartBody = document.getElementById("cart-body");
if (cartBody) {
  var allProducts = [];

  function findProduct(pid) {
    return allProducts.find(function (x) {
      return x.id === pid;
    });
  }

  function renderCart() {
    // drop items whose product no longer exists in the database
    var cart = getCart().filter(function (item) {
      return findProduct(item.id);
    });
    var totalEl = document.getElementById("cart-total");
    var checkoutBtn = document.getElementById("checkout-link");

    if (cart.length === 0) {
      cartBody.innerHTML =
        '<tr><td colspan="6" class="text-center">Your cart is empty.</td></tr>';
      totalEl.textContent = formatPrice(0);
      checkoutBtn.classList.add("disabled");
      return;
    }
    checkoutBtn.classList.remove("disabled");

    // map: turn each cart item into a table row
    cartBody.innerHTML = cart
      .map(function (item) {
        var p = findProduct(item.id);
        return `
        <tr>
          <td>${esc(p.name)}</td>
          <td>${esc(item.size)}</td>
          <td>${formatPrice(p.price)}</td>
          <td><input type="number" min="1" value="${item.qty}" class="form-control qty-input" data-id="${p.id}" data-size="${esc(item.size)}" style="max-width: 90px" /></td>
          <td>${formatPrice(p.price * item.qty)}</td>
          <td><button class="btn btn-outline-danger btn-sm remove-btn" data-id="${p.id}" data-size="${esc(item.size)}">Remove</button></td>
        </tr>`;
      })
      .join("");

    // reduce: running total
    var total = cart.reduce(function (sum, item) {
      return sum + findProduct(item.id).price * item.qty;
    }, 0);
    totalEl.textContent = formatPrice(total);
  }

  cartBody.addEventListener("click", function (e) {
    if (e.target.classList.contains("remove-btn")) {
      var id = Number(e.target.dataset.id);
      var size = e.target.dataset.size;
      // filter: keep everything except the removed item
      saveCart(
        getCart().filter(function (item) {
          return !(item.id === id && item.size === size);
        }),
      );
      renderCart();
    }
  });

  cartBody.addEventListener("change", function (e) {
    if (e.target.classList.contains("qty-input")) {
      var id = Number(e.target.dataset.id);
      var size = e.target.dataset.size;
      var qty = parseInt(e.target.value, 10);
      if (!qty || qty < 1) qty = 1;
      // map: replace the quantity of one item
      saveCart(
        getCart().map(function (item) {
          return item.id === id && item.size === size
            ? { id: item.id, size: item.size, qty: qty }
            : item;
        }),
      );
      renderCart();
    }
  });

  loadProducts()
    .then(function (products) {
      allProducts = products;
      renderCart();
    })
    .catch(function () {
      cartBody.innerHTML =
        '<tr><td colspan="6">' + SERVER_DOWN + "</td></tr>";
    });
}

// ---------- Regular-expression rules (checkout, login, register) ----------
var rules = {
  name: {
    regex: /^[A-Za-z ]{2,}$/,
    message: "Enter your full name (letters and spaces only).",
  },
  email: {
    regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: "Enter a valid email, like name@example.com.",
  },
  phone: {
    regex: /^(\+92|0)3\d{2}-?\d{7}$/,
    message: "Enter a valid Pakistani mobile number, like 0300-1234567.",
  },
  address: {
    regex: /^[\s\S]{10,}$/,
    message: "Address must be at least 10 characters.",
  },
  password: {
    regex: /^.{8,}$/,
    message: "Password must be at least 8 characters.",
  },
};

// validates the listed fields, shows errors, returns true if all are valid
function validateFields(fields) {
  var allValid = true;
  fields.forEach(function (field) {
    var input = document.getElementById(field);
    var valid = rules[field].regex.test(input.value.trim());
    input.classList.toggle("is-invalid", !valid);
    input.classList.toggle("is-valid", valid);
    document.getElementById(field + "-error").textContent = rules[field].message;
    if (!valid) allValid = false;
  });
  return allValid;
}

function showMessage(type, text) {
  var message = document.getElementById("form-message");
  message.className = "alert alert-" + type;
  message.textContent = text;
}

// shows server-side field errors (400 responses) under the right inputs
function showServerErrors(errors) {
  Object.keys(errors || {}).forEach(function (field) {
    var input = document.getElementById(field);
    var box = document.getElementById(field + "-error");
    if (input && box) {
      input.classList.add("is-invalid");
      box.textContent = errors[field];
    }
  });
}

// ---------- Checkout: POST /api/orders (login required) ----------
var form = document.getElementById("checkout-form");
if (form) {
  var submitBtn = form.querySelector("button[type=submit]");

  if (!getToken()) {
    showMessage(
      "info",
      "Please log in to place an order. You will come back here afterwards.",
    );
    document.getElementById("form-message").innerHTML +=
      ' <a href="login.html?next=checkout.html">Log in</a> or <a href="register.html?next=checkout.html">create an account</a>.';
  } else {
    var me = getUser();
    if (me) {
      document.getElementById("name").value = me.name;
      document.getElementById("email").value = me.email;
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var valid = validateFields(["name", "email", "phone", "address"]);

    if (!valid) {
      showMessage("danger", "Please fix the errors above.");
      return;
    }
    if (!getToken()) {
      window.location.href = "login.html?next=checkout.html";
      return;
    }
    var cart = getCart();
    if (cart.length === 0) {
      showMessage("warning", "Your cart is empty.");
      return;
    }

    submitBtn.disabled = true;
    api("/api/orders", {
      method: "POST",
      body: {
        items: cart.map(function (i) {
          return { id: i.id, size: i.size, qty: i.qty };
        }),
        shipping: {
          name: document.getElementById("name").value.trim(),
          email: document.getElementById("email").value.trim(),
          phone: document.getElementById("phone").value.trim(),
          address: document.getElementById("address").value.trim(),
        },
      },
    })
      .then(function (r) {
        if (r.status === 201) {
          saveCart([]);
          form.reset();
          form.querySelectorAll(".is-valid").forEach(function (el) {
            el.classList.remove("is-valid");
          });
          showMessage(
            "success",
            "Order placed. Thank you! Order #" +
              r.data._id.slice(-6).toUpperCase() +
              " - total " +
              formatPrice(r.data.total) +
              ".",
          );
        } else if (r.status === 401) {
          window.location.href = "login.html?next=checkout.html";
        } else {
          showServerErrors(r.data.errors);
          showMessage("danger", r.data.error || "Could not place the order.");
        }
      })
      .catch(function () {
        showMessage("danger", SERVER_DOWN);
      })
      .then(function () {
        submitBtn.disabled = false;
      });
  });
}

// ---------- Login / Register pages ----------
function afterAuth() {
  var next = new URLSearchParams(window.location.search).get("next");
  // only allow redirects to our own pages
  window.location.href = /^[a-z]+\.html$/.test(next || "") ? next : "index.html";
}

function handleAuthForm(formId, path, fields) {
  var f = document.getElementById(formId);
  if (!f) return;
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validateFields(fields)) {
      showMessage("danger", "Please fix the errors above.");
      return;
    }
    var body = {};
    fields.forEach(function (name) {
      body[name] = document.getElementById(name).value.trim();
    });
    // passwords are sent as typed (not trimmed)
    if (body.password !== undefined)
      body.password = document.getElementById("password").value;

    api(path, { method: "POST", body: body })
      .then(function (r) {
        if (r.ok) {
          setSession(r.data);
          afterAuth();
        } else {
          showServerErrors(r.data.errors);
          showMessage("danger", r.data.error || "Something went wrong.");
        }
      })
      .catch(function () {
        showMessage("danger", SERVER_DOWN);
      });
  });
}

handleAuthForm("register-form", "/api/auth/register", ["name", "email", "password"]);
handleAuthForm("login-form", "/api/auth/login", ["email", "password"]);
