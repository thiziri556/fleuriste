const router = require('express').Router();
const c = require('../controllers/bouquetController');
const { optionnel, exiger, requireRole, asyncH: h } = require('../middleware/auth');

router.get('/', optionnel, h(c.lister));
router.post('/', requireRole('employe'), h(c.creer));
router.get('/:id', optionnel, h(c.obtenir));
router.put('/:id', requireRole('employe'), h(c.modifier));
router.delete('/:id', requireRole('employe'), h(c.supprimer));

router.get('/:id/likes/count', exiger, h(c.nombreLikes));
router.get('/:id/likes', exiger, h(c.listeLikers));
router.post('/:id/like', requireRole('client'), h(c.basculerLike));

module.exports = router;
