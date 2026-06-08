const multer = require("multer");
const express = require("express");

const storage = multer.memoryStorage();
const upload = multer({
  storage:storage
});

module.exports = upload;
