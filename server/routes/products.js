const express = require("express");
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();
const {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProducts,
  getProductById,
} = require("../controllers/products");

router.route("/").get(getAllProducts).post(authenticateToken, requireAdmin, createProduct);


router
  .route("/:id")
  .get(getProductById)
  .put(authenticateToken, requireAdmin, updateProduct)
  .delete(authenticateToken, requireAdmin, deleteProduct);

module.exports = router;
