const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');
const { sequelize, Fleur, Bouquet, User, BouquetFleur } = require('./models');
const seed = require('./seed');
const { requireRole, asyncH } = require('./middleware/auth');
const bouquetController = require('./controllers/bouquetController');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// CORS (inutile avec le proxy Vite). À activer si le front est servi depuis une AUTRE origine :
//   FRONT_ORIGIN=http://localhost:3000 npm start
// Avec des cookies, l'origine doit être exacte (pas « * ») et Allow-Credentials doit valoir true.
if (process.env.FRONT_ORIGIN) {
  app.use((req, res, next) => {
    res.set({
      'Access-Control-Allow-Origin': process.env.FRONT_ORIGIN,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
    });
    if (req.method === 'OPTIONS') return res.sendStatus(204);   // requête « preflight »
    next();
  });
}
app.use(session({                                   // sessions : uniquement pour le backoffice
  secret: process.env.SESSION_SECRET || 'session-secret-dev',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 8 * 3600 * 1000 }
}));

/* ---------- API REST (routeurs + contrôleurs, authentification par JWT) ---------- */
app.use('/api/user', require('./routes/user'));
app.use('/api/bouquets', require('./routes/bouquets'));
app.use('/api/fleurs', require('./routes/fleurs'));
app.use('/api/achats', require('./routes/achats'));
app.post('/like', requireRole('client'), asyncH(bouquetController.basculerLike));   // les employés ne peuvent pas liker   // POST /like?id=nn

/* ---------- Backoffice employé (pages serveur + session) ---------- */
app.use('/backoffice', require('./routes/backoffice'));

/* ---------- (option) servir le front React compilé : même origine, pas de CORS ---------- */
const dist = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(dist)) app.use(express.static(dist));

app.use((err, req, res, next) => {
  if (err.name === 'SequelizeUniqueConstraintError') return res.status(409).json({ erreur: 'Cette valeur existe déjà' });
  console.error(err);
  res.status(500).json({ erreur: 'Erreur serveur' });
});

(async () => {
  await sequelize.sync();
  await seed({ Fleur, Bouquet, User, BouquetFleur });
  const port = process.env.PORT || 4000;
  app.listen(port, () => console.log(`API prête sur http://localhost:${port}`));
})();
