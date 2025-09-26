const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authLimiter = require('../middlewares/rateLimiter');

router.post('/register', authLimiter, authController.register);
router.get('/activate/:token', authController.activateAccount);
router.post('/login', authLimiter, authController.login);
router.get("/getAllUser", authController.getAllUsers);

module.exports = router;
