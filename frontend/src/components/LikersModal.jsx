// Liste des utilisateurs qui ont aimé un bouquet
export default function LikersModal({ bouquet, users, onClose }) {
  return (
    <>
      <div className="modal fade show d-block" role="dialog" onClick={onClose}>
        <div className="modal-dialog modal-dialog-centered modal-sm" onClick={e => e.stopPropagation()}>
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Ils aiment « {bouquet.nom} »</h5>
              <button type="button" className="close" onClick={onClose} aria-label="Fermer"><span>&times;</span></button>
            </div>
            <ul className="list-group list-group-flush">
              {users.length
                ? users.map(u => <li key={u.id} className="list-group-item">👤 {u.nomComplet}</li>)
                : <li className="list-group-item text-muted">Personne pour le moment.</li>}
            </ul>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
}
