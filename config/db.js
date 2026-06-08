const mongoose = require("mongoose");
const dbgr = require("debug")("developement:mongoose");

function connectDb() {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
      console.log("Connected with the database");
    })
    .catch((err) => {
      console.log("Not connected", err);
    });
}

module.exports = connectDb;
