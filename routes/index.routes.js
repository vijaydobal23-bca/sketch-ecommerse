const express = require("express");
const router = express.Router();
const isLoggendIn = require("../middlewares/isLoggedIn");
const productModel = require("../model/product.model");

router.get('/' , (req , res)=>{
  res.render("index");
});

router.get("/shop" ,isLoggendIn , async(req ,res)=>{
  let products = await productModel.find();
  res.render("shop" , {products, user: req.user});
})

module.exports = router;
