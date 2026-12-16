// ---------- Cart helpers (shared by every page) ----------
// The cart is an array of { id, size, qty }. It is kept in localStorage so it
// survives moving between pages (index -> product -> cart -> checkout).

function getCart() {
  try {
    var cart = JSON.parse(localStorage.getItem("cart")) || [];
    // ignore old items saved without a size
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

function loadProducts() {
  return fetch("products.json").then(function (res) {
    return res.json();
  });
}

function sizeOptions(p) {
  return p.sizes
    .map(function (s) {
      return `<option value="${s.label}">${s.label}</option>`;
    })
    .join("");
}

updateCartCount();

// ---------- Home page: product grid from products.json ----------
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
              <img src="${p.image}" class="card-img-top" alt="${p.name}" />
            </a>
            <div class="card-body d-flex flex-column">
              <h5 class="card-title">${p.name}</h5>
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
      grid.innerHTML =
        "<p>Could not load products. Run the site with a local server (e.g. Live Server).</p>";
    });

  grid.addEventListener("click", function (e) {
    if (e.target.classList.contains("add-btn")) {
      var card = e.target.closest(".card");
      var size = card.querySelector(".size-select").value;
      addToCart(Number(e.target.dataset.id), size, 1);
    }
  });
}

// ---------- Product page: one product from products.json ----------
var detail = document.getElementById("product-detail");
if (detail) {
  var id = Number(new URLSearchParams(window.location.search).get("id")) || 1;

  loadProducts()
    .then(function (products) {
      var p = products.find(function (item) {
        return item.id === id;
      });
      if (!p) {
        detail.innerHTML = "<p>Product not found.</p>";
        return;
      }
      document.title = "Diners - " + p.name;

      var sizeRows = p.sizes
        .map(function (s) {
          return `<tr><td>${s.label}</td><td>${s.dimensions}</td></tr>`;
        })
        .join("");

      detail.innerHTML = `
        <div class="col-12 col-md-6">
          <img src="${p.image}" class="img-fluid rounded" alt="${p.name}" />
        </div>
        <div class="col-12 col-md-6">
          <h1>${p.name}</h1>
          <p class="fs-3 fw-bold">${formatPrice(p.price)}</p>
          <p>${p.description}</p>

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
      detail.innerHTML =
        "<p>Could not load product. Run the site with a local server (e.g. Live Server).</p>";
    });
}

// ---------- Cart page ----------
var cartBody = document.getElementById("cart-body");
if (cartBody) {
  var allProducts = [];

  function renderCart() {
    var cart = getCart();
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
        var p = allProducts.find(function (x) {
          return x.id === item.id;
        });
        return `
        <tr>
          <td>${p.name}</td>
          <td>${item.size}</td>
          <td>${formatPrice(p.price)}</td>
          <td><input type="number" min="1" value="${item.qty}" class="form-control qty-input" data-id="${p.id}" data-size="${item.size}" style="max-width: 90px" /></td>
          <td>${formatPrice(p.price * item.qty)}</td>
          <td><button class="btn btn-outline-danger btn-sm remove-btn" data-id="${p.id}" data-size="${item.size}">Remove</button></td>
        </tr>`;
      })
      .join("");

    // reduce: running total
    var total = cart.reduce(function (sum, item) {
      var p = allProducts.find(function (x) {
        return x.id === item.id;
      });
      return sum + p.price * item.qty;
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
        '<tr><td colspan="6">Could not load products. Run the site with a local server (e.g. Live Server).</td></tr>';
    });
}

// ---------- Checkout form validation (regular expressions) ----------
var form = document.getElementById("checkout-form");
if (form) {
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
  };

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var allValid = true;

    Object.keys(rules).forEach(function (field) {
      var input = document.getElementById(field);
      var valid = rules[field].regex.test(input.value.trim());
      input.classList.toggle("is-invalid", !valid);
      input.classList.toggle("is-valid", valid);
      document.getElementById(field + "-error").textContent =
        rules[field].message;
      if (!valid) allValid = false;
    });

    var message = document.getElementById("form-message");
    if (!allValid) {
      message.className = "alert alert-danger";
      message.textContent = "Please fix the errors above.";
      return;
    }
    if (getCart().length === 0) {
      message.className = "alert alert-warning";
      message.textContent = "Your cart is empty.";
      return;
    }

    saveCart([]);
    form.reset();
    form.querySelectorAll(".is-valid").forEach(function (el) {
      el.classList.remove("is-valid");
    });
    message.className = "alert alert-success";
    message.textContent = "Order placed. Thank you!";
  });
}
