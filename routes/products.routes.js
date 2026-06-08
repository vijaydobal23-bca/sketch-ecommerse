const express = require("express");
const upload = require("../config/multer");
const router = express.Router();
const productModel = require("../model/product.model");
const ownerModel = require("../model/owner.model");

router.get("/", (req, res) => {
  res.send("Hello productRouter");
});

router.post("/create", upload.single("image"), async (req, res) => {
  try {
    const { name, price, discount, bgcolor, panelcolor, textcolor } = req.body;
    const owner = await ownerModel.findOne();

    if (!req.file) {
      return res.status(400).send("Please select a product image");
    }

    if (!owner) {
      return res.status(400).send("Please create owner first");
    }

    const product = await productModel.create({
      image: req.file.buffer,
      name,
      price,
      discount,
      bgcolor,
      panelcolor,
      textcolor,
      owner: owner._id,
    });

    owner.products.push(product._id);
    await owner.save();

    res.redirect("/owner/admin");
  } catch (error) {
    console.log(error);
    res.status(500).send("Could not create product");
  }
});

module.exports = router;
