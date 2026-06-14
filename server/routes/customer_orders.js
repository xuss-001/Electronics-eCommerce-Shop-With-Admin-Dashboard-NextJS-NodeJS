const express = require('express');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

const {
    getCustomerOrder,
    createCustomerOrder,
    updateCustomerOrder,
    deleteCustomerOrder,
    getAllOrders 
  } = require('../controllers/customer_orders');

  router.route('/')
  .get(requireAdmin, getAllOrders)
  .post(createCustomerOrder);

  router.route('/:id')
  .get(getCustomerOrder)
  .put(requireAdmin, updateCustomerOrder) 
  .delete(requireAdmin, deleteCustomerOrder); 


  module.exports = router;