const router = require('express').Router();
const c = require('../controllers/fleurController');
const { optionnel, asyncH: h } = require('../middleware/auth');

router.get('/', optionnel, h(c.lister));
router.get('/:id', optionnel, h(c.obtenir));

module.exports = router;
