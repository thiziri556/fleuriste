import { configureStore } from '@reduxjs/toolkit';
import auth from './authSlice.js';
import cart from './cartSlice.js';

// Le JWT n'est plus recopié dans localStorage (lisible par n'importe quel script) :
// la persistance de la connexion repose sur le cookie httpOnly.
export default configureStore({ reducer: { auth, cart } });
