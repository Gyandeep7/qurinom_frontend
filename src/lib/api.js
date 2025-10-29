import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://qurinom-backend-ke5j.onrender.com/api'
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

// Initialize auth header from localStorage on module load to avoid missing headers after refresh
const existingToken = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
if (existingToken) {
  setAuthToken(existingToken);
}


