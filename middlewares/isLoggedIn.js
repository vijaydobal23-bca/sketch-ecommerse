const jwt = require("jsonwebtoken");
const userModel = require("../model/user.model");

async function isLoggendIn(req ,res , next){
  if(!req.cookies.token){
    return res.redirect("/");
  }

  try {
    const decoded = await jwt.verify(req.cookies.token , process.env.JWT_SECRET);
    let user = await userModel.findOne({email:decoded.email}).select("-password");
    if (!user) {
      return res.redirect("/");
    }
    req.user = user;
    next();

  } catch (error) {
    console.log("Error" , error);
    res.redirect("/");
  }
};


module.exports = isLoggendIn;
