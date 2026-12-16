# Assignment 3: Diners

Same reference site as Assignment 2: **Diners** (https://diners.com.pk/).

## Features

- **Add to Cart** on the home and product pages updates the cart count in the header.
- **cart.html** lists the cart, lets you change quantity or remove items, and shows a running total (built with `map`, `filter` and `reduce`).
- **checkout.html** has a form (name, email, phone, address) validated with regular expressions. Invalid fields show an error and block submission.
- **products.json** holds the product data, loaded with the Fetch API on page load.

## How to run

`fetch()` does not work from `file://`, so open the folder with a local server (for example the VS Code Live Server extension) and visit `index.html`.

## Notes

The cart is stored in `localStorage` so it is kept when moving between pages.
