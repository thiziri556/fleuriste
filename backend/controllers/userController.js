const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { signer, revoquer, poserCookie, effacerCookie } = require('../middleware/auth');

const publicUser = u => ({ id: u.id, login: u.login, nomComplet: u.nomComplet, role: u.role });

exports.register = async (req, res) => {
  const { login, password, nomComplet } = req.body;
  if (!login || !password || !nomComplet) return res.status(400).json({ erreur: 'Tous les champs sont obligatoires' });
  if (await User.findOne({ where: { login } })) return res.status(409).json({ erreur: 'Ce login existe déjà' });
  const u = await User.create({ login, nomComplet, password: await bcrypt.hash(password, 10) });
  const token = signer(u);
  poserCookie(res, token);
  res.status(201).json({ token, user: publicUser(u) });
};

// Authentification positive : renvoie le JWT et le nom complet de l'utilisateur
exports.login = async (req, res) => {
  const u = await User.findOne({ where: { login: req.body.login } });
  if (!u || !(await bcrypt.compare(req.body.password || '', u.password)))
    return res.status(401).json({ erreur: 'Login ou mot de passe incorrect' });
  const token = signer(u);
  poserCookie(res, token);                               // cookie httpOnly valable 1 h
  res.json({ token, user: publicUser(u) });              // la réponse contient aussi le rôle (user.role)
};

// Un JWT est sans état : au logout on mémorise son identifiant pour le refuser ensuite, et on efface le cookie
exports.logout = (req, res) => {
  if (req.auth) revoquer(req.auth.jti);
  effacerCookie(res);
  const fin = () => res.json({ ok: true });
  req.session ? req.session.destroy(fin) : fin();     // ferme aussi la session du backoffice
};

exports.me = async (req, res) => {
  const u = await User.findByPk(req.userId);
  u ? res.json(publicUser(u)) : res.status(401).json({ erreur: 'Utilisateur inconnu' });
};
