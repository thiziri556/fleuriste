import { createSlice } from '@reduxjs/toolkit';

// L'état vit en mémoire : un F5 le vide. C'est le cookie httpOnly (renvoyé par /api/user/me)
// qui permet de le reremplir au chargement de l'application.
const authSlice = createSlice({
  name: 'auth',
  initialState: { token: null, user: null },      // user = { id, login, nomComplet, role }
  reducers: {
    setCredentials: (state, { payload }) => { state.token = payload.token ?? null; state.user = payload.user; },
    clearCredentials: state => { state.token = null; state.user = null; }
  }
});

export const { setCredentials, clearCredentials } = authSlice.actions;
export default authSlice.reducer;
