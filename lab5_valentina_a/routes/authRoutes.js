const express = require('express');
const router = express.Router();
const auth = require('../controllers/authController');
const { isAuthenticated } = require('../middleware/auth');
const { registerRules, loginRules } = require('../middleware/validation');

router.get('/register', auth.showRegister);
router.post('/register', registerRules, auth.register);
router.get('/login', auth.showLogin);
router.post('/login', loginRules, auth.login);
router.post('/logout', auth.logout);
router.get('/profile', isAuthenticated, auth.profile);

module.exports = router;
