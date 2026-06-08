const express = require("express");
const ownerModel = require("../model/owner.model");
const orderModel = require("../model/order.model");
const bcrypt = require("bcryptjs");


const router = express.Router();

router.get("/" , (req ,res)=>{
  res.send("Hello ownerRouter")
})

router.get("/login", (req, res) => {
  res.render("owner-login", { error: null });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const owner = await ownerModel.findOne({ email });

  if (!owner) {
    return res.status(401).render("owner-login", {
      error: "Incorrect email or password",
    });
  }

  const storedPassword = owner.password || "";
  const isHashed = storedPassword.startsWith("$2");

  let isValidPassword = false;
  if (isHashed) {
    isValidPassword = await bcrypt.compare(password, storedPassword);
  } else {
    isValidPassword = storedPassword === password;
  }

  if (!isValidPassword) {
    return res.status(401).render("owner-login", {
      error: "Incorrect email or password",
    });
  }

  return res.redirect("/owner/admin");
});

router.post("/create",async (req ,res)=>{
  const owners = await ownerModel.find();
  console.log(owners);
  if(owners.length >0){
    return res.status(503).send("Cant create multiple owners");
  }

  console.log(req.body);
  const {fullname ,email , password} = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  await ownerModel.create({
    fullname,
    email,
    password: hashedPassword,
  })

  res.redirect("/owner/admin");
});

router.get("/admin" , (req ,res)=>{
  res.render("createproducts");
})

router.get("/orders", async (req, res) => {
  const owner = await ownerModel.findOne();
  const filter = owner ? { owner: owner._id } : {};

  const orders = await orderModel
    .find(filter)
    .populate("user", "fullname email")
    .sort({ createdAt: -1 });

  res.render("owner-orders", { orders });
});

router.post("/orders/:orderId/accept", async (req, res) => {
  const { orderId } = req.params;
  const owner = await ownerModel.findOne();
  const order = await orderModel.findById(orderId);

  if (
    order &&
    order.status === "pending" &&
    (!owner || order.owner?.toString() === owner._id.toString())
  ) {
    order.status = "accepted";
    await order.save();
  }

  res.redirect("/owner/orders");
});

router.post("/orders/:orderId/confirm", async (req, res) => {
  const { orderId } = req.params;
  const owner = await ownerModel.findOne();
  const order = await orderModel.findById(orderId);

  if (
    order &&
    (order.status === "accepted" || order.status === "pending") &&
    (!owner || order.owner?.toString() === owner._id.toString())
  ) {
    order.status = "confirmed";
    await order.save();
  }

  res.redirect("/owner/orders");
});

module.exports = router;
