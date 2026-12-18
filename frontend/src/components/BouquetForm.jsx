import { useEffect, useState } from 'react';
import { fetchData, postData, putData } from '../api.js';

// Formulaire d'ajout (bouquet = null) ou de modification d'un bouquet — réservé aux employés
export default function BouquetForm({ bouquet, onClose, onSaved }) {
  const [catalogue, setCatalogue] = useState([]);
  const [nom, setNom] = useState(bouquet?.nom || '');
  const [description, setDescription] = useState(bouquet?.description || '');
  const [image, setImage] = useState(bouquet?.image || '');
  const [lignes, setLignes] = useState(
    (bouquet?.fleurs || []).filter(f => f.id).map(f => ({ fleurId: f.id, nom: f.nom, quantite: f.quantite }))
  );
  const [choix, setChoix] = useState('');
  const [qte, setQte] = useState(1);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    fetchData('/api/fleurs')
      .then(l => { setCatalogue(l); if (l.length) setChoix(String(l[0].id)); })
      .catch(e => setErreur(e.message));
  }, []);

  function ajouterLigne() {
    const f = catalogue.find(x => String(x.id) === choix);
    if (!f) return;
    const q = Math.max(1, parseInt(qte) || 1);
    setLignes(ls => ls.some(l => l.fleurId === f.id)
      ? ls.map(l => l.fleurId === f.id ? { ...l, quantite: l.quantite + q } : l)
      : [...ls, { fleurId: f.id, nom: f.nom, quantite: q }]);
  }

  async function envoyer(e) {
    e.preventDefault();
    if (!nom.trim() || !lignes.length) return setErreur('Un nom et au moins une fleur sont nécessaires.');
    const donnees = { nom: nom.trim(), description, image, fleurs: lignes.map(({ fleurId, quantite }) => ({ fleurId, quantite })) };
    try {
      bouquet ? await putData(`/api/bouquets/${bouquet.id}`, donnees) : await postData('/api/bouquets', donnees);
      onSaved(bouquet ? `Bouquet « ${nom} » modifié.` : `Bouquet « ${nom} » ajouté.`);
    } catch (err) { setErreur(err.message); }
  }

  return (
    <>
      <div className="modal fade show d-block" role="dialog" style={{ overflowY: 'auto' }} onClick={onClose}>
        <div className="modal-dialog modal-dialog-centered" onClick={e => e.stopPropagation()}>
          <form className="modal-content" onSubmit={envoyer}>
            <div className="modal-header">
              <h5 className="modal-title">{bouquet ? 'Modifier le bouquet' : 'Ajouter un bouquet'}</h5>
              <button type="button" className="close" onClick={onClose} aria-label="Fermer"><span>&times;</span></button>
            </div>
            <div className="modal-body">
              {erreur && <div className="alert alert-danger">{erreur}</div>}
              <div className="form-group"><label>Nom</label>
                <input className="form-control" value={nom} onChange={e => setNom(e.target.value)} required /></div>
              <div className="form-group"><label>Description</label>
                <textarea className="form-control" rows="2" value={description} onChange={e => setDescription(e.target.value)} /></div>
              <div className="form-group"><label>Image (URL)</label>
                <input className="form-control" value={image} onChange={e => setImage(e.target.value)} placeholder="https://…" /></div>

              <label>Composition</label>
              <div className="form-row mb-2">
                <div className="col-6"><select className="custom-select" value={choix} onChange={e => setChoix(e.target.value)}>
                  {catalogue.map(f => <option key={f.id} value={f.id}>{f.nom}</option>)}</select></div>
                <div className="col-3"><input className="form-control" type="number" min="1" value={qte} onChange={e => setQte(e.target.value)} /></div>
                <div className="col-3"><button type="button" className="btn btn-outline-primary btn-block" onClick={ajouterLigne}>+</button></div>
              </div>
              <ul className="list-group">
                {lignes.length === 0 && <li className="list-group-item text-muted">Aucune fleur ajoutée.</li>}
                {lignes.map(l => (
                  <li key={l.fleurId} className="list-group-item d-flex justify-content-between align-items-center">
                    {l.quantite} × {l.nom}
                    <button type="button" className="btn btn-sm btn-outline-danger"
                            onClick={() => setLignes(ls => ls.filter(x => x.fleurId !== l.fleurId))}>Retirer</button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-light" onClick={onClose}>Annuler</button>
              <button className="btn btn-success">{bouquet ? 'Enregistrer' : 'Créer le bouquet'}</button>
            </div>
          </form>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
}
