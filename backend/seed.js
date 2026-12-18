// Insère les données de test SANS écraser l'existant (findOrCreate)
const bcrypt = require('bcryptjs');
const img = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=70`;

module.exports = async function seed({ Fleur, Bouquet, User, BouquetFleur }) {
  const fleurs = [
    ['Rose rouge', 'Symbole de passion, tige longue.', 2.5],
    ['Tulipe', 'Couleurs vives, fraîcheur du printemps.', 1.8],
    ['Pivoine', 'Grosses fleurs parfumées et romantiques.', 4.2],
    ['Lys blanc', 'Élégant et très parfumé.', 3.2],
    ['Tournesol', 'Solaire et joyeux.', 2.2],
    ['Gypsophile', 'Petites fleurs blanches, effet nuage.', 1.2],
    ['Eucalyptus', 'Feuillage argenté, senteur fraîche.', 1.5],
    ['Lavande', 'Bleu-violet, parfum apaisant.', 1.4]
  ];
  const F = {};
  for (const [nom, description, prixUnitaire] of fleurs) {
    const [f] = await Fleur.findOrCreate({ where: { nom }, defaults: { description, prixUnitaire } });
    F[nom] = f;
  }

  const bouquets = [
    ['Passion', 'Le classique des amoureux.', '1490750967868-88aa4486c946', { 'Rose rouge': 12, 'Gypsophile': 5 }],
    ['Printemps', 'Un souffle de couleurs.', '1487530811176-3780de880c2d', { 'Tulipe': 15, 'Eucalyptus': 3 }],
    ['Romance', 'Doux, parfumé, délicat.', '1455659817273-f96807779a8a', { 'Pivoine': 7, 'Eucalyptus': 5, 'Gypsophile': 3 }],
    ['Soleil', 'De la lumière en bouquet.', '1561181286-d3fee7d55364', { 'Tournesol': 8, 'Lavande': 5 }],
    ['Pureté', 'Blanc et élégant, pour les grandes occasions.', '1518895949257-7621c3c786d7', { 'Lys blanc': 6, 'Gypsophile': 6 }]
  ];
  for (const [nom, description, photo, compo] of bouquets) {
    const [b, cree] = await Bouquet.findOrCreate({ where: { nom }, defaults: { description, image: img(photo) } });
    if (cree) for (const [fl, quantite] of Object.entries(compo)) {
      await BouquetFleur.create({ BouquetId: b.id, FleurId: F[fl].id, quantite });
    }
  }

  const users = [
    ['employe', 'employe123', 'Salma Employée', 'employe'],
    ['client', 'client123', 'Karim Client', 'client']
  ];
  for (const [login, mdp, nomComplet, role] of users) {
    await User.findOrCreate({ where: { login }, defaults: { password: await bcrypt.hash(mdp, 10), nomComplet, role } });
  }
};
