import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { postData } from '../api.js';
import { isAuthentificated } from '../auth.js';
import { changerQuantite, vider } from '../store/cartSlice.js';

// Panier : envoie la liste des bouquets + le JWT (ajouté automatiquement par postData)
export default function Panier({ bouquets, onClose, onDone }) {
  const dispatch = useDispatch();
  const items = useSelector(s => s.cart.items);
  const [adresse, setAdresse] = useState('');
  const [erreur, setErreur] = useState('');

  const connecte = isAuthentificated();
  const prix = id => bouquets.find(b => b.id === id)?.prix;
  const total = items.reduce((s, i) => s + (prix(i.bouquetId) || 0) * i.quantite, 0);

  async function valider() {
    if (!connecte) return setErreur('Connectez-vous pour valider votre commande.');
    if (!adresse.trim()) return setErreur("Indiquez l'adresse de livraison.");
    try {
      await postData('/api/achats', {
        adresse,
        items: items.map(({ bouquetId, quantite }) => ({ bouquetId, quantite }))
      });
      dispatch(vider());
      onDone(`Commande enregistrée : livraison à ${adresse}.`);
    } catch (e) { setErreur(e.message); }
  }

  return (
    <>
      <div className="modal fade show d-block" role="dialog" onClick={onClose}>
        <div className="modal-dialog modal-dialog-centered" onClick={e => e.stopPropagation()}>
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Mon panier</h5>
              <button type="button" className="close" onClick={onClose} aria-label="Fermer"><span>&times;</span></button>
            </div>
            <div className="modal-body">
              {erreur && <div className="alert alert-danger">{erreur}</div>}
              {items.length === 0 ? (
                <p className="text-muted mb-0">Votre panier est vide. Ajoutez un bouquet depuis la liste.</p>
              ) : (
                <>
                  <ul className="list-group mb-3">
                    {items.map(i => (
                      <li key={i.bouquetId} className="list-group-item d-flex justify-content-between align-items-center">
                        <span>{i.nom}</span>
                        <span className="d-flex align-items-center">
                          <button className="btn btn-sm btn-outline-secondary"
                                  onClick={() => dispatch(changerQuantite({ bouquetId: i.bouquetId, delta: -1 }))}>−</button>
                          <span className="mx-2">{i.quantite}</span>
                          <button className="btn btn-sm btn-outline-secondary"
                                  onClick={() => dispatch(changerQuantite({ bouquetId: i.bouquetId, delta: 1 }))}>+</button>
                        </span>
                      </li>
                    ))}
                  </ul>
                  {connecte && <p className="text-right font-weight-bold">Total : {total.toFixed(2)} €</p>}
                  <div className="form-group mb-0">
                    <label>Adresse de livraison</label>
                    <input className="form-control" value={adresse} onChange={e => setAdresse(e.target.value)}
                           placeholder="Numéro, rue, ville" />
                  </div>
                </>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-light" onClick={onClose}>Continuer mes achats</button>
              <button className="btn btn-primary" disabled={!items.length} onClick={valider}>Valider la commande</button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
}
