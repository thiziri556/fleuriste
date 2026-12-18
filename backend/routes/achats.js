const router = require('express').Router();
const c = require('../controllers/achatController');
const { exiger, requireRole, asyncH: h } = require('../middleware/auth');

router.post('/', requireRole('client'), h(c.creer));
router.get('/', exiger, h(c.lister));

module.exports = router;
