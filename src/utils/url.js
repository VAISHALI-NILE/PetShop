import { domain } from "./domain";

const apiAuth = {
  login: `${domain}/user/login`,
  SignUp: `${domain}/user/sign-up`,
  getUser: `${domain}/user`, // + /:userId  (PUT to update, /:userId/password)

  getProducts: `${domain}/product/get`,
  getProduct: `${domain}/product`, // + /:productId

  getCart: `${domain}/cart`, // + /:userId
  addToCart: `${domain}/cart/add`,
  updateCart: `${domain}/cart/update`, // + /:userId/:productId
  removeFromCart: `${domain}/cart/remove`, // + /:userId/:productId
  clearCart: `${domain}/cart/clear`, // + /:userId

  createOrder: `${domain}/order/create`,
  getOrders: `${domain}/order/orders`, // + /:userId
  order: `${domain}/order`, // + /:orderId

  subscribe: `${domain}/newsletter/subscribe`,
};

export { apiAuth };
