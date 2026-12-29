// Personal numbers: roll number FA24-BCS-136
const N = 36;
module.exports = {
    N,
    P: (N % 5) + 8,   // 9 products to seed
    Q: (N % 5) + 3,   // 4 = largest quantity of one product in a cart
    T: N * 100,       // 3600 = free shipping from this amount
    SHIPPING: 200
};
