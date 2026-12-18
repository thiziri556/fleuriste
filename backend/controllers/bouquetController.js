const { Bouquet, Fleur, User, BouquetFleur, Like, AchatBouquet } = require('../models');

const inclure = [
  { model: Fleur, through: { attributes: ['quantite'] } },
  { model: User, as: 'likers', attributes: ['id'], through: { attributes: [] } }
];
const charger = id => Bouquet.findByPk(id, { include: inclure });

// Sans utilisateur authentifié : ni prix, ni likes
function serialiser(b, userId) {
  const connecte = !!userId;
  const base = {
    id: b.id, nom: b.nom, description: b.description, image: b.image,
    fleurs: b.Fleurs.map(f => ({
      id: f.id, nom: f.nom, quantite: f.BouquetFleur.quantite,
      ...(connecte && { prixUnitaire: f.prixUnitaire })
    }))
  };
  if (!connecte) return base;
  return {
    ...base,
    prix: +b.Fleurs.reduce((s, f) => s + f.prixUnitaire * f.BouquetFleur.quantite, 0).toFixed(2),
    likes: b.likers.length,
    liked: b.likers.some(u => u.id === userId)
  };
}

async function remplacerFleurs(bouquetId, lignes) {
  const total = new Map();
  for (const l of lignes) total.set(l.fleurId, (total.get(l.fleurId) || 0) + Math.max(1, parseInt(l.quantite) || 1));
  await BouquetFleur.destroy({ where: { BouquetId: bouquetId } });
  for (const [FleurId, quantite] of total)
    if (await Fleur.findByPk(FleurId)) await BouquetFleur.create({ BouquetId: bouquetId, FleurId, quantite });
}

exports.lister = async (req, res) => {
  const bouquets = await Bouquet.findAll({ include: inclure, order: [['id', 'ASC']] });
  res.json(bouquets.map(b => serialiser(b, req.userId)));
};

exports.obtenir = async (req, res) => {
  const b = await charger(req.params.id);
  b ? res.json(serialiser(b, req.userId)) : res.status(404).json({ erreur: 'Bouquet introuvable' });
};

exports.creer = async (req, res) => {
  const { nom, description, image, fleurs } = req.body;
  if (!nom || !Array.isArray(fleurs) || !fleurs.length)
    return res.status(400).json({ erreur: 'Un nom et au moins une fleur sont nécessaires' });
  const b = await Bouquet.create({ nom, description, image });
  await remplacerFleurs(b.id, fleurs);
  res.status(201).json(serialiser(await charger(b.id), req.userId));
};

exports.modifier = async (req, res) => {
  const b = await Bouquet.findByPk(req.params.id);
  if (!b) return res.status(404).json({ erreur: 'Bouquet introuvable' });
  const { nom, description, image, fleurs } = req.body;
  await b.update({
    ...(nom !== undefined && { nom }),
    ...(description !== undefined && { description }),
    ...(image !== undefined && { image })
  });
  if (Array.isArray(fleurs)) await remplacerFleurs(b.id, fleurs);
  res.json(serialiser(await charger(b.id), req.userId));
};

exports.supprimer = async (req, res) => {
  const b = await Bouquet.findByPk(req.params.id);
  if (!b) return res.status(404).json({ erreur: 'Bouquet introuvable' });
  await BouquetFleur.destroy({ where: { BouquetId: b.id } });
  await Like.destroy({ where: { BouquetId: b.id } });
  await AchatBouquet.destroy({ where: { BouquetId: b.id } });
  await b.destroy();
  res.json({ ok: true });
};

exports.nombreLikes = async (req, res) => {
  const id = parseInt(req.params.id);
  if (!(await Bouquet.findByPk(id))) return res.status(404).json({ erreur: 'Bouquet introuvable' });
  res.json({ id, likes: await Like.count({ where: { BouquetId: id } }) });
};

exports.listeLikers = async (req, res) => {
  const id = parseInt(req.params.id);
  if (!(await Bouquet.findByPk(id))) return res.status(404).json({ erreur: 'Bouquet introuvable' });
  const users = await User.findAll({
    attributes: ['id', 'nomComplet'],
    include: [{ model: Bouquet, as: 'aimes', where: { id }, attributes: [], through: { attributes: [] } }]
  });
  res.json(users);
};

// Bascule like / unlike. L'id vient de /:id/like  ou de la query string  /like?id=nn
exports.basculerLike = async (req, res) => {
  const id = parseInt(req.params.id || req.query.id);
  if (!id || !(await Bouquet.findByPk(id))) return res.status(404).json({ erreur: 'Bouquet introuvable' });
  const where = { UserId: req.userId, BouquetId: id };
  const existant = await Like.findOne({ where });
  existant ? await existant.destroy() : await Like.create(where);
  res.json({ liked: !existant, likes: await Like.count({ where: { BouquetId: id } }) });
};
