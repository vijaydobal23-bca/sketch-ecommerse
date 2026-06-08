const generateToken = require("../utils/generateToken");
const userModel = require("../model/user.model");
const bcrypt = require("bcryptjs");

async function registerUser(req, res) {
  try {
    const { email, password, fullname } = req.body;
    const isUserExists = await userModel.findOne({ email });

    if (isUserExists) {
      return res.status(400).send("Aready have account");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({
      fullname,
      email,
      password: hashedPassword,
    });

    const token = generateToken(user);

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "Strict",
    });

    if (req.headers.accept && req.headers.accept.includes("application/json")) {
      return res.status(200).json({ user, token });
    }

    return res.redirect("/shop");
  } catch (error) {
    console.log("error", error);
    return res.status(500).send("Something went wrong");
  }
}

async function loginUser(req, res) {
  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Incorrect email or password",
      });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(400).json({
        message: "Incorrect email or password",
      });
    }

    const token = generateToken(user);

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "Strict",
    });

    const { password: _, ...safeUser } = user._doc;

    if (req.headers.accept && req.headers.accept.includes("application/json")) {
      return res.status(200).json({
        message: "User logged in successfully",
        user: safeUser,
      });
    }

    return res.redirect("/shop");
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Server error",
    });
  }
}

function userLogout(req, res) {
  res.cookie("token", "", {
    httpOnly: true,
    expires: new Date(0),
  });

  res.redirect("/");
}

module.exports = { registerUser, loginUser, userLogout };
