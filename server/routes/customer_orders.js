const express = require('express');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const {
    getCustomerOrder,
    createCustomerOrder,
    updateCustomerOrder,
    deleteCustomerOrder,
    getAllOrders 
  } = require('../controllers/customer_orders');

  router.route('/')
  .get(authenticateToken, requireAdmin, getAllOrders)
  .post(createCustomerOrder);

  router.route('/:id')
  .get(getCustomerOrder)
  .put(authenticateToken, requireAdmin, updateCustomerOrder) 
  .delete(authenticateToken, requireAdmin, deleteCustomerOrder); 


  module.exports = router;