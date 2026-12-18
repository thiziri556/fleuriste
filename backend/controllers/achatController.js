const { Achat, Bouquet, Fleur } = require('../models');

const arrondi = n => +n.toFixed(2);

exports.creer = async (req, res) => {
  const { adresse, items } = req.body;
  if (!adresse || !Array.isArray(items) || !items.length)
    return res.status(400).json({ erreur: 'Adresse et bouquets requis' });
  const achat = await Achat.create({ UserId: req.userId, adresse });
  for (const it of items) {
    const b = await Bouquet.findByPk(it.bouquetId);
    if (b) await achat.addBouquet(b, { through: { quantite: Math.max(1, parseInt(it.quantite) || 1) } });
  }
  res.status(201).json({ id: achat.id, date: achat.date });
};

// Historique de l'utilisateur AUTHENTIFIÉ uniquement : l'identifiant vient du token (req.userId),
// jamais d'un paramètre de la requête. Les totaux sont calculés ici, côté back-end.
exports.lister = async (req, res) => {
  const achats = await Achat.findAll({
    where: { UserId: req.userId },
    order: [['date', 'DESC']],
    include: [{
      model: Bouquet, through: { attributes: ['quantite'] },
      include: [{ model: Fleur, through: { attributes: ['quantite'] } }]
    }]
  });

  res.json(achats.map(a => {
    const bouquets = a.Bouquets.map(b => {
      const prixUnitaire = b.Fleurs.reduce((s, f) => s + f.prixUnitaire * f.BouquetFleur.quantite, 0);
      const quantite = b.AchatBouquet.quantite;
      return { id: b.id, nom: b.nom, quantite, prixUnitaire: arrondi(prixUnitaire), sousTotal: arrondi(prixUnitaire * quantite) };
    });
    return { id: a.id, date: a.date, adresse: a.adresse, bouquets, total: arrondi(bouquets.reduce((s, b) => s + b.sousTotal, 0)) };
  }));
};
