const { Fleur } = require('../models');

// Les prix unitaires ne sont rendus qu'aux utilisateurs authentifiés
const vue = (f, userId) => ({
  id: f.id, nom: f.nom, description: f.description,
  ...(userId && { prixUnitaire: f.prixUnitaire })
});

exports.lister = async (req, res) =>
  res.json((await Fleur.findAll({ order: [['nom', 'ASC']] })).map(f => vue(f, req.userId)));

exports.obtenir = async (req, res) => {
  const f = await Fleur.findByPk(req.params.id);
  f ? res.json(vue(f, req.userId)) : res.status(404).json({ erreur: 'Fleur introuvable' });
};
