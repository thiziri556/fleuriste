// Backoffice employé : pages rendues par le serveur, brouillon du bouquet conservé dans la SESSION
// (et recopié en base pour pouvoir le reprendre après une déconnexion).
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { Fleur, Bouquet, User, BouquetFleur } = require('../models');
const { optionnel, signer, revoquer, poserCookie, effacerCookie } = require('../middleware/auth');

const FRONT = process.env.FRONT_URL || 'http://localhost:3000';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brouillonVide = () => ({ nom: '', description: '', image: '', fleurs: [] });

/* ---------- Même charte graphique que le site React ---------- */
const THEME = `
:root{--plum:#3d1535;--plum-2:#5b2250;--rose:#c76b8a;--rose-deep:#a8457a;--rose-soft:#fbe9ef;--gold:#c9a24a;--cream:#fffaf6;--ink:#2b1a28}
html{scroll-behavior:smooth}
body{font-family:'Nunito',sans-serif;padding-top:78px;color:var(--ink);background:var(--cream)}
h1,h2,h3,h4,h5,.navbar-brand{font-family:'Playfair Display',serif}
@keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes float{0%,100%{transform:translate(0,0)}50%{transform:translate(30px,-20px)}}
.navbar.bg-primary{background:linear-gradient(90deg,var(--plum),var(--plum-2))!important;box-shadow:0 4px 24px rgba(61,21,53,.35);padding:.7rem 1.2rem}
.navbar-brand{font-size:1.4rem}
.btn{border-radius:50px;font-weight:700;transition:transform .2s,box-shadow .2s,background .2s}
.btn:hover:not(:disabled){transform:translateY(-2px)}
.btn-primary{background:linear-gradient(135deg,var(--rose),var(--rose-deep));border:0;box-shadow:0 6px 16px rgba(168,69,122,.3)}
.btn-primary:hover{background:linear-gradient(135deg,var(--rose-deep),var(--plum-2))}
.btn-success{background:linear-gradient(135deg,#3f8f6b,#2c6e50);border:0}
.btn-outline-primary{color:var(--rose-deep);border-color:var(--rose)}
.btn-outline-primary:hover{background:var(--rose-deep);border-color:var(--rose-deep)}
.btn-outline-danger{border-color:#d8798f;color:#c0486a}.btn-outline-danger:hover{background:#c0486a;border-color:#c0486a}
.badge-warning{background:var(--gold);color:#fff}
.hero{position:relative;overflow:hidden;border-radius:26px;text-align:center;color:#fff;padding:2.6rem 1.2rem;margin-bottom:2rem;background:linear-gradient(135deg,var(--plum),var(--plum-2));box-shadow:0 20px 50px rgba(61,21,53,.28);animation:fadeUp .7s both}
.hero::before{content:'';position:absolute;top:-120px;left:-80px;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle,rgba(199,107,138,.5),transparent 70%);animation:float 10s ease-in-out infinite}
.hero>*{position:relative}
.hero small{display:block;letter-spacing:.35em;text-transform:uppercase;font-size:.72rem;color:#e7b9c9;font-weight:700}
.hero h1{font-size:clamp(1.8rem,5vw,2.6rem);margin:.3rem 0}
.hero p{margin:0;color:rgba(255,255,255,.8)}
.panel{border:0;border-radius:20px;background:#fff;box-shadow:0 6px 24px rgba(91,34,80,.08);padding:1.5rem;margin-bottom:1.5rem;animation:fadeUp .7s .1s both}
.panel h2{font-size:1.3rem;color:var(--plum);margin-bottom:1rem}
.panel h2::after{content:' ✿';color:var(--gold);font-size:1rem}
.form-control,.custom-select{border-radius:12px}
.form-control:focus,.custom-select:focus{border-color:var(--rose);box-shadow:0 0 0 .2rem rgba(199,107,138,.25)}
label{font-weight:700;color:var(--plum-2);font-size:.9rem}
.ligne{display:flex;justify-content:space-between;align-items:center;padding:.6rem 1rem;margin-bottom:.5rem;border-radius:14px;background:var(--rose-soft);animation:fadeUp .35s both}
.ligne .qte{font-weight:700;color:var(--rose-deep)}
.vide{padding:1rem;border:2px dashed #ecc9d6;border-radius:14px;color:#9a7d92;text-align:center}
.alert{border:0;border-radius:14px;animation:fadeUp .4s}
.mini{border:0;border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 6px 18px rgba(91,34,80,.08);transition:transform .3s,box-shadow .3s;animation:fadeUp .6s both}
.mini:hover{transform:translateY(-5px);box-shadow:0 14px 30px rgba(91,34,80,.18)}
.mini img{height:110px;width:100%;object-fit:cover}
.mini div{padding:.5rem .8rem;font-family:'Playfair Display',serif;color:var(--plum)}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
`;

const layout = (corps, connecte) => `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#3d1535">
<title>Backoffice – Fleurs Express</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@4.6.2/dist/css/bootstrap.min.css">
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;700&family=Playfair+Display:wght@600&display=swap" rel="stylesheet">
<style>${THEME}</style></head>
<body><nav class="navbar navbar-dark bg-primary fixed-top">
  <span class="navbar-brand"><span class="spinner-grow spinner-grow-sm text-warning"></span> Fleurs Express
  <span class="badge badge-warning ml-2" style="font-family:Nunito">Backoffice</span></span>
  <div class="d-flex align-items-center">
    <a class="btn btn-outline-light btn-sm mr-2" href="${esc(FRONT)}">← Retour au site</a>
    ${connecte ? '<form method="post" action="/backoffice/logout" class="m-0"><button class="btn btn-warning btn-sm text-white">Se déconnecter</button></form>' : ''}
  </div>
</nav>
<main class="container pb-5" style="max-width:820px">${corps}</main></body></html>`;

const pageLogin = (erreur = '') => layout(`
<div class="hero"><small>Espace employé</small><h1>Connexion</h1><p>Réservé à l'équipe de Fleurs Express.</p></div>
<div class="panel" style="max-width:460px;margin:auto">
${erreur ? `<div class="alert alert-danger">${esc(erreur)}</div>` : ''}
<form method="post" action="/backoffice/login">
<div class="form-group"><label>Login</label><input class="form-control" name="login" required autofocus></div>
<div class="form-group"><label>Mot de passe</label><input class="form-control" type="password" name="password" required></div>
<button class="btn btn-primary btn-block">Se connecter</button></form></div>`, false);

async function pageForm(req) {
  const d = req.session.draft;
  const fleurs = await Fleur.findAll({ order: [['nom', 'ASC']] });
  const existants = await Bouquet.findAll({ order: [['id', 'DESC']], limit: 6 });
  const flash = req.session.flash; req.session.flash = null;
  const options = fleurs.map(f => `<option value="${f.id}">${esc(f.nom)} (${f.prixUnitaire.toFixed(2)} €)</option>`).join('');
  const lignes = d.fleurs.map((l, i) => `<div class="ligne"><span><span class="qte">${l.quantite} ×</span> ${esc(l.nom)}</span>
    <button class="btn btn-sm btn-outline-danger" name="action" value="remove:${i}">Retirer</button></div>`).join('')
    || '<div class="vide">Aucune fleur ajoutée pour le moment.</div>';
  const secours = "this.onerror=null;this.src='https://placehold.co/300x200/f8bbd0/7b1f4b?text=Bouquet'";

  return layout(`
<div class="hero"><small>Espace employé</small><h1>Nouveau bouquet</h1>
<p>Votre brouillon est conservé, même si vous vous déconnectez.</p></div>
${flash ? `<div class="alert alert-${flash.type}">${esc(flash.texte)}</div>` : ''}
<form method="post" action="/backoffice/draft">
  <div class="panel"><h2>Informations</h2>
    <div class="form-group"><label>Nom du bouquet</label><input class="form-control" name="nom" value="${esc(d.nom)}" placeholder="Ex. : Aurore"></div>
    <div class="form-group"><label>Description</label><textarea class="form-control" name="description" rows="2">${esc(d.description)}</textarea></div>
    <div class="form-group mb-0"><label>Image (URL)</label><input class="form-control" name="image" value="${esc(d.image)}" placeholder="https://…"></div>
  </div>
  <div class="panel"><h2>Composition</h2>
    <div class="form-row align-items-end mb-3">
      <div class="col-12 col-sm-6 mb-2"><label>Genre de fleur</label><select class="custom-select" name="fleurId">${options}</select></div>
      <div class="col-6 col-sm-3 mb-2"><label>Nombre</label><input class="form-control" type="number" min="1" name="quantite" value="1"></div>
      <div class="col-6 col-sm-3 mb-2"><button class="btn btn-outline-primary btn-block" name="action" value="add">+ Ajouter</button></div>
    </div>
    ${lignes}
    <div class="d-flex flex-wrap mt-4" style="gap:.6rem">
      <button class="btn btn-outline-primary" name="action" value="save">Enregistrer le brouillon</button>
      <button class="btn btn-success" name="action" value="finalize">Finaliser le bouquet</button>
    </div>
  </div>
</form>
<h5 class="mb-3" style="color:var(--plum)">Derniers bouquets créés</h5>
<div class="row">${existants.map((b, i) => `<div class="col-6 col-md-4 mb-3"><div class="mini" style="animation-delay:${i * 80}ms">
  <img src="${esc(b.image || '')}" alt="${esc(b.nom)}" onerror="${secours}"><div>${esc(b.nom)}</div></div></div>`).join('')}</div>`, true);
}

router.use(optionnel);

// Si l'employé est déjà connecté sur le site (cookie JWT), sa session de backoffice s'ouvre automatiquement
async function ouvrirSession(req) {
  if (req.session.userId) return true;
  if (req.role !== 'employe') return false;
  const u = await User.findByPk(req.userId);
  if (!u || u.role !== 'employe') return false;
  req.session.userId = u.id;
  req.session.draft = u.brouillon ? JSON.parse(u.brouillon) : brouillonVide();
  return true;
}
const employe = async (req, res, next) => (await ouvrirSession(req)) ? next() : res.redirect('/backoffice');
const sauverBrouillon = req => User.update({ brouillon: JSON.stringify(req.session.draft) }, { where: { id: req.session.userId } });

router.get('/', async (req, res) => res.send((await ouvrirSession(req)) ? await pageForm(req) : pageLogin()));

router.post('/login', async (req, res) => {
  const u = await User.findOne({ where: { login: req.body.login } });
  if (!u || u.role !== 'employe' || !(await bcrypt.compare(req.body.password || '', u.password)))
    return res.send(pageLogin('Identifiants invalides ou accès réservé aux employés.'));
  poserCookie(res, signer(u));                       // l'employé est aussi connecté sur le site
  req.session.regenerate(() => {
    req.session.userId = u.id;
    req.session.draft = u.brouillon ? JSON.parse(u.brouillon) : brouillonVide();   // on retrouve le brouillon sauvegardé
    req.session.save(() => res.redirect('/backoffice'));
  });
});

router.post('/logout', (req, res) => {
  if (req.auth) revoquer(req.auth.jti);
  effacerCookie(res);
  req.session.destroy(() => res.redirect('/backoffice'));
});

router.post('/draft', employe, async (req, res) => {
  const d = req.session.draft;
  const { action = 'save', nom, description, image, fleurId, quantite } = req.body;
  Object.assign(d, { nom: nom ?? '', description: description ?? '', image: image ?? '' });

  if (action === 'add') {
    const f = await Fleur.findByPk(fleurId);
    const q = Math.max(1, parseInt(quantite) || 1);
    if (f) {
      const ligne = d.fleurs.find(l => l.fleurId === f.id);
      ligne ? (ligne.quantite += q) : d.fleurs.push({ fleurId: f.id, nom: f.nom, quantite: q });
    }
  } else if (action.startsWith('remove:')) {
    d.fleurs.splice(parseInt(action.split(':')[1]), 1);
  } else if (action === 'finalize') {
    if (!d.nom.trim() || !d.fleurs.length) {
      req.session.flash = { type: 'warning', texte: 'Un nom et au moins une fleur sont nécessaires.' };
    } else {
      try {
        const b = await Bouquet.create({ nom: d.nom.trim(), description: d.description, image: d.image || null });
        for (const l of d.fleurs) await BouquetFleur.create({ BouquetId: b.id, FleurId: l.fleurId, quantite: l.quantite });
        req.session.draft = brouillonVide();
        req.session.flash = { type: 'success', texte: `Bouquet « ${b.nom} » ajouté au catalogue. Il est déjà visible sur le site.` };
      } catch {
        req.session.flash = { type: 'danger', texte: 'Ce nom de bouquet existe déjà.' };
      }
    }
  }
  await sauverBrouillon(req);        // le brouillon est aussi stocké en base (lié à l'employé)
  res.redirect('/backoffice');
});

module.exports = router;
