const express = require("express");

const router = express.Router();
const { searchProducts } = require("../controllers/products");

router.route("/").get(searchProducts);

module.exports = router;
