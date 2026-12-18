import { useEffect, useState } from 'react';
import { fetchData } from '../api.js';

// Historique des achats de l'utilisateur connecté (les totaux sont calculés par le back-end)
export default function MesAchats({ onClose }) {
  const [achats, setAchats] = useState(null);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    fetchData('/api/achats').then(setAchats).catch(e => setErreur(e.message));
  }, []);

  return (
    <>
      <div className="modal fade show d-block" role="dialog" style={{ overflowY: 'auto' }} onClick={onClose}>
        <div className="modal-dialog modal-dialog-centered modal-lg" onClick={e => e.stopPropagation()}>
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Mes achats</h5>
              <button type="button" className="close" onClick={onClose} aria-label="Fermer"><span>&times;</span></button>
            </div>
            <div className="modal-body">
              {erreur && <div className="alert alert-danger">{erreur}</div>}
              {achats === null && !erreur && <p className="text-muted">Chargement…</p>}
              {achats && achats.length === 0 && <p className="text-muted mb-0">Vous n'avez encore rien acheté.</p>}
              {achats && achats.map(a => (
                <div key={a.id} className="card mb-3">
                  <div className="card-header d-flex justify-content-between">
                    <span>🗓 {new Date(a.date).toLocaleString('fr-FR')}</span>
                    <strong>{a.total.toFixed(2)} €</strong>
                  </div>
                  <div className="table-responsive">
                    <table className="table table-sm mb-0">
                      <thead><tr><th>Bouquet</th><th>Qté</th><th className="text-right">Prix</th><th className="text-right">Sous-total</th></tr></thead>
                      <tbody>
                        {a.bouquets.map(b => (
                          <tr key={b.id}>
                            <td>{b.nom}</td><td>{b.quantite}</td>
                            <td className="text-right">{b.prixUnitaire.toFixed(2)} €</td>
                            <td className="text-right">{b.sousTotal.toFixed(2)} €</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="card-footer small text-muted">Livré à : {a.adresse}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
}
