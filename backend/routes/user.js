const router = require('express').Router();
const c = require('../controllers/userController');
const { exiger, optionnel, asyncH: h } = require('../middleware/auth');

router.post('/', h(c.login));            // POST /api/user        (alias de /login)
router.post('/login', h(c.login));
router.post('/register', h(c.register));
router.post('/logout', optionnel, c.logout);
router.get('/me', exiger, h(c.me));

module.exports = router;
