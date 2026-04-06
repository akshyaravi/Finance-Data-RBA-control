const express = require('express');
const {
  getUsers,
  getUser,
  updateUserStatus,
  updateUserRole,
  deleteUser,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router({ mergeParams: true });

router.use(protect);
router.use(authorize('ADMIN'));

router.route('/').get(getUsers);

router.route('/:id').get(getUser).delete(deleteUser);

router.route('/:id/status').put(updateUserStatus);
router.route('/:id/role').put(updateUserRole);

module.exports = router;

