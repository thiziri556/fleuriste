import Img from './Img.jsx';
import { isAuthentificated, isEmploye } from '../auth.js';

export default function BouquetCard({ bouquet: b, onLike, onShowLikers, onAddToCart, onEdit, onDelete, dansPanier = 0 }) {
  const connecte = isAuthentificated();
  const employe = isEmploye();

  return (
    <div className="card bouquet-card h-100 shadow-sm">
      <div className="card-header d-flex justify-content-between align-items-center">
        <strong>{b.nom}</strong>
        {connecte && b.prix !== undefined && (
          <span className="badge badge-pill badge-warning">{Number(b.prix).toFixed(2)} €</span>
        )}
      </div>
      <Img className="card-img-top" src={b.image} alt={b.nom} />
      <div className="card-body">
        <p className="card-text">{b.description}</p>
        <ul className="list-unstyled small mb-0">
          {(b.fleurs || []).map(f => <li key={f.nom}>🌸 {f.quantite} × {f.nom}</li>)}
        </ul>
      </div>
      <div className="card-footer bg-white">
        <div className="d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center">
            {/* grisé si l'utilisateur n'est pas authentifié */}
            <button className={'btn btn-sm ' + (connecte && b.liked ? 'btn-danger' : 'btn-outline-danger')}
                    disabled={!connecte || employe}
                    title={!connecte ? 'Connectez-vous pour aimer ce bouquet' : employe ? 'Réservé aux clients' : ''}
                    onClick={() => onLike(b.id)} aria-pressed={!!b.liked}>
              <span key={String(!!b.liked)} className={'heart' + (connecte && b.liked ? ' pop' : '')}>{connecte && b.liked ? '♥' : '♡'}</span>
            </button>
            {connecte && b.likes !== undefined && (
              <button className="btn btn-link btn-sm px-2" onClick={() => onShowLikers(b)}
                      title="Voir qui a aimé ce bouquet">
                {b.likes} like{b.likes > 1 ? 's' : ''}
              </button>
            )}
          </div>
          {!employe && (
          <button className="btn btn-sm btn-primary" onClick={() => onAddToCart(b)}>
            Ajouter{dansPanier > 0 && <span className="badge badge-light ml-1">×{dansPanier}</span>}
          </button>
          )}
        </div>
        {/* Modifier / Supprimer : visibles uniquement pour un employé (confort d'affichage, pas une sécurité) */}
        {employe && (
          <div className="d-flex mt-2">
            <button className="btn btn-sm btn-outline-secondary flex-fill mr-1" onClick={() => onEdit(b)}>Modifier</button>
            <button className="btn btn-sm btn-outline-danger flex-fill ml-1" onClick={() => onDelete(b)}>Supprimer</button>
          </div>
        )}
      </div>
    </div>
  );
}
