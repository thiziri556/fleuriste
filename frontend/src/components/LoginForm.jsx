import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { postData } from '../api.js';
import { setCredentials } from '../store/authSlice.js';

// Formulaire de login (ou d'inscription) → POST /api/user/login, réponse stockée dans Redux
export default function LoginForm({ onClose, inscription: debutInscription = false }) {
  const dispatch = useDispatch();
  const [inscription, setInscription] = useState(debutInscription);
  const [form, setForm] = useState({ login: '', password: '', nomComplet: '' });
  const [erreur, setErreur] = useState('');
  const maj = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function envoyer(e) {
    e.preventDefault();
    try {
      const { token, user } = await postData(inscription ? '/api/user/register' : '/api/user/login', form);
      dispatch(setCredentials({ token, user }));     // état global : token + nom complet
      onClose();
    } catch (err) { setErreur(err.message); }
  }

  return (
    <>
      <div className="modal fade show d-block" role="dialog" onClick={onClose}>
        <div className="modal-dialog modal-dialog-centered" onClick={e => e.stopPropagation()}>
          <form className="modal-content" onSubmit={envoyer}>
            <div className="modal-header">
              <h5 className="modal-title">{inscription ? 'Créer un compte' : 'Connexion'}</h5>
              <button type="button" className="close" onClick={onClose} aria-label="Fermer"><span>&times;</span></button>
            </div>
            <div className="modal-body">
              {erreur && <div className="alert alert-danger">{erreur}</div>}
              {inscription && (
                <div className="form-group"><label>Nom complet</label>
                  <input className="form-control" name="nomComplet" value={form.nomComplet} onChange={maj} required /></div>
              )}
              <div className="form-group"><label>Login</label>
                <input className="form-control" name="login" value={form.login} onChange={maj} required /></div>
              <div className="form-group"><label>Mot de passe</label>
                <input className="form-control" type="password" name="password" value={form.password} onChange={maj} required /></div>
              {!inscription && <small className="text-muted">Compte de test : client / client123</small>}
            </div>
            <div className="modal-footer justify-content-between">
              <button type="button" className="btn btn-link" onClick={() => { setInscription(!inscription); setErreur(''); }}>
                {inscription ? "J'ai déjà un compte" : 'Créer un compte'}
              </button>
              <button className="btn btn-primary">{inscription ? "S'inscrire" : 'Se connecter'}</button>
            </div>
          </form>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
}
