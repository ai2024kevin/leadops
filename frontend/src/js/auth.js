import { api } from './api.js';
import { $ } from './utils/dom.js';

export async function checkAdmin() {
  const { has_admin } = await api('/auth/check');
  return has_admin;
}

export async function login(email, password) {
  const data = await api('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  localStorage.setItem('leadops_token', data.access_token);
  return data;
}

export async function register(name, email, password) {
  const data = await api('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  localStorage.setItem('leadops_token', data.access_token);
  return data;
}

export function logout() {
  localStorage.removeItem('leadops_token');
  window.location.hash = '#login';
}

export async function getMe() {
  return await api('/auth/me');
}
