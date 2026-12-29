// Personal numbers, derived from roll number FA24-BCS-088
const N = 88; // last two digits of the roll number

const P = (N % 5) + 8; // number of products to seed          -> 11
const Q = (N % 5) + 3; // max quantity of one product in cart -> 6
const T = N * 100; //     free shipping from this subtotal (Rs.) -> 8800

const SHIPPING_FEE = 200; // Rs., charged below T

module.exports = { N, P, Q, T, SHIPPING_FEE };
