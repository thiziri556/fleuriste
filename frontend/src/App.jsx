import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { deleteData, fetchData, postData } from './api.js';
import { isAuthentificated, isEmploye } from './auth.js';
import { clearCredentials, setCredentials } from './store/authSlice.js';
import { ajouter } from './store/cartSlice.js';
import NavBar from './components/NavBar.jsx';
import Slider from './components/Slider.jsx';
import BouquetCard from './components/BouquetCard.jsx';
import BouquetsLoader from './components/BouquetsLoader.jsx';
import LoginForm from './components/LoginForm.jsx';
import LikersModal from './components/LikersModal.jsx';
import Panier from './components/Panier.jsx';
import MesAchats from './components/MesAchats.jsx';
import BouquetForm from './components/BouquetForm.jsx';

const lireLocal = () => {
  try {
    const d = JSON.parse(localStorage.getItem('mesBouquets'));
    return Array.isArray(d) ? d : [];
  } catch { return []; }
};

export default function App() {
  const dispatch = useDispatch();
  useSelector(s => s.auth.user);                          // re-rend toute l'application quand l'authentification change
  const panier = useSelector(s => s.cart.items);
  const nbPanier = panier.length;                         // nombre de types de bouquets différents (pas la somme des quantités)

  const [bouquets, setBouquets] = useState(lireLocal);
  const [refresh, setRefresh] = useState(0);
  const [modal, setModal] = useState(null);               // 'login' | 'register' | 'panier' | 'achats' | 'bouquet' | null
  const [likers, setLikers] = useState(null);             // { bouquet, users }
  const [message, setMessage] = useState('');
  const [aModifier, setAModifier] = useState(null);       // bouquet en cours de modification (null = ajout)

  useEffect(() => {                                       // le message disparaît tout seul après 3,5 s
    if (!message) return;
    const t = setTimeout(() => setMessage(''), 3500);
    return () => clearTimeout(t);
  }, [message]);

  // Au chargement (ou après F5) : le cookie httpOnly est envoyé automatiquement ; si le JWT est valide,
  // /api/user/me renvoie le nom complet et le rôle, qui remplissent à nouveau l'état Redux.
  useEffect(() => {
    localStorage.removeItem('auth');                       // ancienne version qui stockait le JWT dans localStorage
    fetchData('/api/user/me')
      .then(user => dispatch(setCredentials({ token: null, user })))
      .catch(() => { /* pas de session : visiteur anonyme */ });
  }, []);

  async function deconnecter() {
    try { await postData('/api/user/logout'); } catch { /* le token est de toute façon oublié ici */ }
    dispatch(clearCredentials());
  }

  async function toggleLike(id) {
    if (!isAuthentificated() || isEmploye()) return;      // like réservé aux clients
    const maj = bouquets.map(b => b.id === id
      ? { ...b, liked: !b.liked, likes: b.likes + (b.liked ? -1 : 1) }
      : b);
    setBouquets(maj);
    localStorage.setItem('mesBouquets', JSON.stringify(maj));
    try { await postData(`/like?id=${id}`); }
    catch { setRefresh(k => k + 1); }                      // échec : on resynchronise avec le back-end
  }

  async function voirLikers(b) {
    try { setLikers({ bouquet: b, users: await fetchData(`/api/bouquets/${b.id}/likes`) }); }
    catch (e) { setMessage(e.message); }
  }

  async function supprimerBouquet(b) {
    if (!window.confirm(`Supprimer le bouquet « ${b.nom} » ?`)) return;
    try {
      await deleteData(`/api/bouquets/${b.id}`);
      setMessage(`Bouquet « ${b.nom} » supprimé.`);
      setRefresh(k => k + 1);
    } catch (e) { setMessage(e.message); }
  }

  const ajouterAuPanier = b => {
    if (isEmploye()) return;                              // panier réservé aux clients
    dispatch(ajouter({ bouquetId: b.id, nom: b.nom }));
    setMessage(`« ${b.nom} » ajouté au panier.`);
  };

  return (
    <>
      <BouquetsLoader refresh={refresh} onLoaded={setBouquets} />
      <NavBar nbPanier={nbPanier} onPanier={() => setModal('panier')} onAchats={() => setModal('achats')}
              onLogin={() => setModal('login')} onRegister={() => setModal('register')} onLogout={deconnecter} />
      <Slider />

      <main className="container my-5">
        <div className="section-title">
          <small>Fraîchement composés</small>
          <h2 id="bouquets">Nos bouquets du moment</h2>
        </div>
        {message && (
          <div className="alert alert-success alert-dismissible">
            {message}
            <button type="button" className="close" onClick={() => setMessage('')}><span>&times;</span></button>
          </div>
        )}
        {!isAuthentificated() && (
          <p className="text-center text-muted">Connectez-vous pour voir les prix, aimer un bouquet et commander.</p>
        )}
        {isEmploye() && (
          <div className="text-center mb-4">
            <a className="btn btn-success" href="/backoffice">+ Ajouter un bouquet</a>
          </div>
        )}
        <div className="row">
          {bouquets.map((b, idx) => (
            <div key={b.id} className="col-12 col-sm-6 col-lg-3 mb-4" style={{ '--i': idx }}>
              <BouquetCard bouquet={b} dansPanier={panier.find(i => i.bouquetId === b.id)?.quantite || 0} onLike={toggleLike} onShowLikers={voirLikers} onAddToCart={ajouterAuPanier}
                           onEdit={b => { setAModifier(b); setModal('bouquet'); }} onDelete={supprimerBouquet} />
            </div>
          ))}
        </div>

        <div id="info" className="jumbotron mt-4">
          <h1 className="display-4">Livrés où vous voulez</h1>
          <p className="lead">Lorem ipsum dolor sit amet, consectetur adipisicing elit. Nobis, quae perferendis? Iste, aliquam tempora nisi.</p>
          <hr className="my-4" />
          <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Hic, ratione voluptate sed quo, laborum nobis ad dolores.</p>
          <a className="btn btn-primary btn-lg" href="#bouquets">Choisir un bouquet</a>
        </div>
      </main>

      <footer className="alert alert-primary mb-0 rounded-0 text-center">
        <p className="mb-1">Lorem ipsum dolor sit amet, consectetur adipisicing elit. Quam, voluptatum.</p>
        <a href="#" className="alert-link">Droits des utilisateurs</a>
        <p className="small mb-0 mt-2">© 2026 Fleurs Express – Tous droits réservés.</p>
      </footer>

      {(modal === 'login' || modal === 'register') &&
        <LoginForm inscription={modal === 'register'} onClose={() => setModal(null)} />}
      {modal === 'panier' &&
        <Panier bouquets={bouquets} onClose={() => setModal(null)}
                onDone={m => { setModal(null); setMessage(m); }} />}
      {modal === 'achats' && <MesAchats onClose={() => setModal(null)} />}
      {modal === 'bouquet' && isEmploye() &&
        <BouquetForm bouquet={aModifier} onClose={() => setModal(null)}
                     onSaved={m => { setModal(null); setMessage(m); setRefresh(k => k + 1); }} />}
      {likers && <LikersModal bouquet={likers.bouquet} users={likers.users} onClose={() => setLikers(null)} />}
    </>
  );
}
