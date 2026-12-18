const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const SECRET = process.env.JWT_SECRET || 'secret-de-dev-a-changer';
const revoques = new Set();   // identifiants (jti) des jetons invalidés par un logout

// Cookie httpOnly : invisible pour JavaScript (document.cookie), valable 1 heure
const OPTIONS_COOKIE = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',   // true : uniquement en HTTPS
  maxAge: 3600 * 1000
};
const poserCookie = (res, token) => res.cookie('token', token, OPTIONS_COOKIE);
const effacerCookie = res => res.clearCookie('token', { httpOnly: true, sameSite: 'lax', secure: OPTIONS_COOKIE.secure });

// Le JWT est accepté soit dans l'en-tête  Authorization: Bearer <token>, soit dans le cookie « token »
function extraireToken(req) {
  const h = req.headers.authorization || '';
  if (h.startsWith('Bearer ')) return h.slice(7);
  return (req.cookies && req.cookies.token) || null;
}

function lire(req) {
  const t = extraireToken(req);
  if (!t) return null;
  try {
    const p = jwt.verify(t, SECRET);
    return revoques.has(p.jti) ? null : { id: p.id, role: p.role, jti: p.jti };
  } catch { return null; }
}

// Le JWT contient l'id ET le rôle de l'utilisateur
const signer = user => jwt.sign({ id: user.id, role: user.role }, SECRET, { expiresIn: '1h', jwtid: crypto.randomUUID() });
const revoquer = jti => revoques.add(jti);

// Utilisateur facultatif : req.userId vaut null si personne n'est authentifié
const optionnel = (req, res, next) => {
  req.auth = lire(req);
  req.userId = req.auth ? req.auth.id : null;
  req.role = req.auth ? req.auth.role : null;
  next();
};

// Utilisateur obligatoire → 401 sinon
const exiger = (req, res, next) => {
  optionnel(req, res, () => {
    if (!req.userId) return res.status(401).json({ erreur: 'Authentification requise' });
    next();
  });
};

// Rôle obligatoire : 401 si non authentifié, 403 si authentifié mais sans le bon rôle
const requireRole = (...roles) => (req, res, next) => exiger(req, res, () => {
  if (!roles.includes(req.role)) return res.status(403).json({ erreur: 'Accès interdit : rôle insuffisant' });
  next();
});

// Permet d'écrire des handlers async sans try/catch (Express 4)
const asyncH = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { signer, revoquer, poserCookie, effacerCookie, optionnel, exiger, requireRole, asyncH };
