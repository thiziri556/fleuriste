import store from './store/index.js';
import { clearCredentials } from './store/authSlice.js';

// credentials: 'include' → le navigateur envoie et accepte le cookie httpOnly (même en cross-origin).
// L'en-tête Authorization n'est ajouté que si un JWT est présent dans l'état Redux (juste après un login).
async function requete(url, method = 'GET', body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = store.getState().auth.token;
  if (token) headers.Authorization = `Bearer ${token}`;

  const r = await fetch(url, {
    method, headers, credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  const data = await r.json().catch(() => ({}));

  // Session expirée (cookie d'1 h) alors que l'interface se croit connectée : on se déconnecte
  if (r.status === 401 && store.getState().auth.user) store.dispatch(clearCredentials());
  if (!r.ok) throw new Error(data.erreur || `Erreur ${r.status}`);
  return data;
}

export const fetchData = url => requete(url);
export const postData = (url, body = {}) => requete(url, 'POST', body);
export const putData = (url, body = {}) => requete(url, 'PUT', body);
export const deleteData = url => requete(url, 'DELETE');
