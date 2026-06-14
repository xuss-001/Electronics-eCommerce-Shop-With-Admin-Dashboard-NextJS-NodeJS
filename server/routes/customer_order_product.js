const express = require('express');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const {
    createOrderProduct,
     updateProductOrder,
      deleteProductOrder,
       getProductOrder,
       getAllProductOrders
  } = require('../controllers/customer_order_product');

  router.route('/')
  .get(authenticateToken, requireAdmin, getAllProductOrders)
  .post(createOrderProduct);

  router.route('/:id')
  .get(getProductOrder)
  .put(authenticateToken, requireAdmin, updateProductOrder) 
  .delete(authenticateToken, requireAdmin, deleteProductOrder); 


  module.exports = router;