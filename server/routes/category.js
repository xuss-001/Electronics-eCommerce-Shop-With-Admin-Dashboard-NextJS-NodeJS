const express = require("express");
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const {
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  getAllCategories,
} = require("../controllers/category");

router.route("/").get(getAllCategories).post(authenticateToken, requireAdmin, createCategory);

router
  .route("/:id")
  .get(getCategory)
  .put(authenticateToken, requireAdmin, updateCategory)
  .delete(authenticateToken, requireAdmin, deleteCategory);

module.exports = router;
