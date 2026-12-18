const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize({ dialect: 'sqlite', storage: './database.sqlite', logging: false });

const Fleur = sequelize.define('Fleur', {
  nom: { type: DataTypes.STRING, allowNull: false, unique: true },
  description: DataTypes.TEXT,
  prixUnitaire: { type: DataTypes.FLOAT, allowNull: false }
});

const Bouquet = sequelize.define('Bouquet', {
  nom: { type: DataTypes.STRING, allowNull: false, unique: true },
  description: DataTypes.TEXT,
  image: DataTypes.STRING
});

const User = sequelize.define('User', {
  login: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },          // hash bcrypt
  nomComplet: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.STRING, defaultValue: 'client' },         // 'client' | 'employe'
  brouillon: DataTypes.TEXT                                         // bouquet en cours de confection (JSON)
});

// Tables de liaison
const BouquetFleur = sequelize.define('BouquetFleur', { quantite: { type: DataTypes.INTEGER, defaultValue: 1 } });
const Like = sequelize.define('Like', {});
const Achat = sequelize.define('Achat', {
  date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  adresse: DataTypes.STRING
});
const AchatBouquet = sequelize.define('AchatBouquet', { quantite: { type: DataTypes.INTEGER, defaultValue: 1 } });

// Un bouquet = plusieurs genres de fleurs, chacun avec une quantité
Bouquet.belongsToMany(Fleur, { through: BouquetFleur });
Fleur.belongsToMany(Bouquet, { through: BouquetFleur });

// Likes : N-N entre utilisateurs et bouquets
User.belongsToMany(Bouquet, { through: Like, as: 'aimes', foreignKey: 'UserId', otherKey: 'BouquetId' });
Bouquet.belongsToMany(User, { through: Like, as: 'likers', foreignKey: 'BouquetId', otherKey: 'UserId' });

// Achats : un utilisateur fait des achats datés, chacun contenant un ou plusieurs bouquets
User.hasMany(Achat);
Achat.belongsTo(User);
Achat.belongsToMany(Bouquet, { through: AchatBouquet });
Bouquet.belongsToMany(Achat, { through: AchatBouquet });

module.exports = { sequelize, Fleur, Bouquet, User, BouquetFleur, Like, Achat, AchatBouquet };
