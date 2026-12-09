import axios from 'axios';

export const AUTH_URL = 'https://backend-srv-autenticacion.onrender.com';
export const GESTION_URL = 'https://backend-srv-gestion.onrender.com';
export const REPORTES_URL = 'https://backend-srv-reportes.onrender.com';

export const authApi = axios.create({
  baseURL: AUTH_URL,
  timeout: 30000,
});

export const gestionApi = axios.create({
  baseURL: GESTION_URL,
  timeout: 30000,
});

export const reportesApi = axios.create({
  baseURL: REPORTES_URL,
  timeout: 120000,
});

export function authHeaders(token) {
  return {
    headers: {
      Authorization: 'Bearer ' + token,
    },
  };
}

