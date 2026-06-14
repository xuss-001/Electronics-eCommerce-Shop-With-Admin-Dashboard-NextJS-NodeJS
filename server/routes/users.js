const express = require('express');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

const {
    getUser,
    createUser,
    updateUser,
    deleteUser,
    getAllUsers, 
    getUserByEmail
  } = require('../controllers/users');

  router.route('/')
  .get(requireAdmin, getAllUsers)
  .post(requireAdmin, createUser);

  router.route('/:id')
  .get(getUser)
  .put(updateUser) 
  .delete(requireAdmin, deleteUser);

  router.route('/email/:email')
  .get(requireAdmin, getUserByEmail);


  module.exports = router;