const express = require("express");
const router = express.Router();
const authController = require("../controller/auth.controller");
const isLoggendIn = require("../middlewares/isLoggedIn");
const userModel = require("../model/user.model");
const productModel = require("../model/product.model");
const orderModel = require("../model/order.model");
const ownerModel = require("../model/owner.model");


router.get("/", (req, res) => {
  res.send("Hello userRouter");
});

router.post("/register", authController.registerUser);

router.get("/logout" , authController.userLogout);

router.post("/login",authController.loginUser);

router.get("/add-to-cart/:productId", isLoggendIn, async (req, res) => {
  const { productId } = req.params;
  const product = await productModel.findById(productId);

  if (!product) {
    return res.redirect("/shop");
  }

  const user = await userModel.findById(req.user._id);
  const alreadyInCart = user.cart.some((id) => id.toString() === productId);

  if (!alreadyInCart) {
    user.cart.push(productId);
    await user.save();
  }

  res.redirect("/shop");
});

router.get("/cart", isLoggendIn, async (req, res) => {
  const user = await userModel.findById(req.user._id).populate("cart");
  
  const cartItems = user.cart || [];

  const totalAmount = cartItems.reduce((total, item) => {
    const finalPrice = (item.price || 0) - (item.discount || 0);
    return total + finalPrice;
  }, 0);

  res.render("cart", { cartItems, totalAmount });
});

router.post("/buy", isLoggendIn, async (req, res) => {
  const user = await userModel.findById(req.user._id).populate("cart");

  if (!user.cart.length) {
    return res.redirect("/users/cart");
  }

  const items = user.cart.map((product) => {
    const finalPrice = (product.price || 0) - (product.discount || 0);
    return {
      product: product._id,
      name: product.name,
      price: product.price || 0,
      discount: product.discount || 0,
      finalPrice,
    };
  });

  const totalAmount = items.reduce((total, item) => total + item.finalPrice, 0);
  const ownerId = user.cart[0]?.owner || null;

  const order = await orderModel.create({
    user: user._id,
    owner: ownerId,
    items,
    totalAmount,
    status: "pending",
  });

  user.orders.push(order._id);
  user.cart = [];
  await user.save();

  if (ownerId) {
    await ownerModel.findByIdAndUpdate(ownerId, { $push: { orders: order._id } });
  }

  res.redirect("/users/orders");
});

router.get("/orders", isLoggendIn, async (req, res) => {
  const user = await userModel
    .findById(req.user._id)
    .populate({ path: "orders", options: { sort: { createdAt: -1 } } });

  res.render("orders", { orders: user.orders || [] });
});

module.exports = router;
