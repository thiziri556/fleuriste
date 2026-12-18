import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { fetchData } from '../api.js';

// Appelé par App : récupère /api/bouquets (avec le JWT s'il existe), l'enregistre dans localStorage,
// puis renvoie à App le tableau relu depuis localStorage.
// Il se relance quand l'utilisateur se connecte / déconnecte (l'utilisateur change).
export default function BouquetsLoader({ refresh, onLoaded }) {
  const user = useSelector(s => s.auth.user);

  useEffect(() => {
    fetchData('/api/bouquets')
      .then(data => {
        if (!Array.isArray(data)) throw new Error('Réponse inattendue');
        localStorage.setItem('mesBouquets', JSON.stringify(data));
        onLoaded(JSON.parse(localStorage.getItem('mesBouquets')));
      })
      .catch(() => {
        try {
          const copie = JSON.parse(localStorage.getItem('mesBouquets'));
          if (Array.isArray(copie)) onLoaded(copie);
        } catch { /* rien à afficher */ }
      });
  }, [refresh, user]);

  return null;
}
