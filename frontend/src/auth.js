import store from './store/index.js';

const user = () => store.getState().auth.user;

export const isAuthentificated = () => !!user();
export const whoIsAuthentificated = () => user()?.nomComplet || 'Mon Compte';
export const isEmploye = () => user()?.role === 'employe';
