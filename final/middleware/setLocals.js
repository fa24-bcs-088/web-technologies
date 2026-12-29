// Runs on every request, BEFORE the routes (after session + flash are set up).
// Whatever we put in res.locals is available in every EJS view and partial,
// so header.ejs can show the cart badge and the flash messages on every page.
function setLocals(req, res, next) {
  const cart = req.session.cart || [];

  // total quantity in the cart (reduce adds up every line's qty)
  res.locals.cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  // reading flash messages also clears them, so each message is shown only once
  res.locals.flash = {
    success: req.flash("success"),
    error: req.flash("error"),
  };

  next();
}

module.exports = setLocals;
