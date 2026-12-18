// Same rules as the frontend (Assignment 3), re-checked on the server
// because client-side validation can always be bypassed.
module.exports = {
  name: /^[A-Za-z ]{2,}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^(\+92|0)3\d{2}-?\d{7}$/,
  address: /^[\s\S]{10,}$/,
};
