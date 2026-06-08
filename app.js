const express = require('express');
const nodemailer = require('nodemailer');
const connectDb = require('./config/db');
require('dotenv').config();
const expressSessions = require("express-session");
const flash = require("flash");
const cookieParser = require("cookie-parser");

const userRouter = require("./routes/user.routes");
const ownerRouter = require("./routes/owner.routes");
const productsRouter = require("./routes/products.routes");

const indexRouter = require("./routes/index.routes");





const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

app.set('view engine', 'ejs');
connectDb();



// app.use(
//   expressSessions({
//     resave:false,
//     saveUninitialized:false,
//     secret:process.env.EXPRESS_SESSIONS_SECRET,
//   })
// );

// app.use(flash());


app.use("/",indexRouter);

app.use("/owner" , ownerRouter);
app.use("/users" , userRouter);
app.use("/products" , productsRouter);


app.listen(3000, () => {
  console.log('🚀 Server running on http://localhost:3000');
});
