import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] },            // [{ bouquetId, nom, quantite }]
  reducers: {
    ajouter: (s, { payload }) => {
      const l = s.items.find(i => i.bouquetId === payload.bouquetId);
      l ? l.quantite++ : s.items.push({ ...payload, quantite: 1 });
    },
    changerQuantite: (s, { payload: { bouquetId, delta } }) => {
      const l = s.items.find(i => i.bouquetId === bouquetId);
      if (!l) return;
      l.quantite += delta;
      if (l.quantite <= 0) s.items = s.items.filter(i => i.bouquetId !== bouquetId);
    },
    vider: s => { s.items = []; }
  }
});

export const { ajouter, changerQuantite, vider } = cartSlice.actions;
export default cartSlice.reducer;
