import { isAuthentificated, isEmploye, whoIsAuthentificated } from '../auth.js';

export default function NavBar({ onLogin, onRegister, onLogout, onPanier, onAchats, nbPanier }) {
  const connecte = isAuthentificated();
  const employe = isEmploye();

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary fixed-top">
      <a className="navbar-brand" href="#accueil">
        <span className="spinner-grow spinner-grow-sm text-warning" role="status" />{' '}
        Fleurs Express
      </a>
      <button className="navbar-toggler" type="button" data-toggle="collapse" data-target="#menu"
              aria-controls="menu" aria-expanded="false" aria-label="Ouvrir le menu">
        <span className="navbar-toggler-icon" />
      </button>

      <div className="collapse navbar-collapse" id="menu">
        <ul className="navbar-nav mr-auto">
          <li className="nav-item active"><a className="nav-link" href="#accueil">Accueil</a></li>

          <li className="nav-item dropdown">
            <a className="nav-link dropdown-toggle" href="#" id="dd1" role="button" data-toggle="dropdown"
               aria-haspopup="true" aria-expanded="false">Bouquets</a>
            <div className="dropdown-menu" aria-labelledby="dd1">
              <a className="dropdown-item" href="#bouquets">Tous les bouquets</a>
              <div className="dropdown-divider" />
              <a className="dropdown-item" href="#bouquets">Roses</a>
              <a className="dropdown-item" href="#bouquets">Mariage</a>
            </div>
          </li>

          <li className="nav-item dropdown">
            <a className="nav-link dropdown-toggle" href="#" id="dd2" role="button" data-toggle="dropdown"
               aria-haspopup="true" aria-expanded="false">Services</a>
            <div className="dropdown-menu" aria-labelledby="dd2">
              <a className="dropdown-item" href="#info">Livraison à domicile</a>
              <a className="dropdown-item" href="#info">Abonnement mensuel</a>
            </div>
          </li>

          {employe && <li className="nav-item"><a className="nav-link" href="/backoffice">Espace employé</a></li>}
        </ul>

        <ul className="navbar-nav align-items-lg-center">
          {!employe && (
          <li className="nav-item my-2 my-lg-0 mr-lg-2">
            <button className="btn btn-outline-light btn-sm" onClick={onPanier}>
              🛒 Panier <span key={nbPanier} className="badge badge-warning cart-badge">{nbPanier}</span>
            </button>
          </li>
          )}

          {/* « Mon Compte » devient le nom complet de l'utilisateur authentifié */}
          <li className="nav-item dropdown">
            <a className="nav-link dropdown-toggle" href="#" id="ddCompte" role="button" data-toggle="dropdown"
               aria-haspopup="true" aria-expanded="false">👤 {whoIsAuthentificated()}</a>
            <div className="dropdown-menu dropdown-menu-right" aria-labelledby="ddCompte">
              {connecte ? (
                <>
                  {!employe && <button className="dropdown-item" onClick={onAchats}>Mes achats</button>}
                  {!employe && <div className="dropdown-divider" />}
                  <button className="dropdown-item" onClick={onLogout}>Se déconnecter</button>
                </>
              ) : (
                <>
                  <button className="dropdown-item" onClick={onLogin}>Se connecter</button>
                  <button className="dropdown-item" onClick={onRegister}>Créer un compte</button>
                </>
              )}
            </div>
          </li>
        </ul>
      </div>
    </nav>
  );
}
