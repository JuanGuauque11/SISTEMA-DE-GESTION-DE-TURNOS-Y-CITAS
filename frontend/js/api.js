// ================================================================
//  api.js — Cliente HTTP centralizado para BarberKing
// ================================================================

const API_BASE = 'http://localhost:3000/api';

// ── Token helpers ────────────────────────────────────────────────
const getToken  = () => localStorage.getItem('bk_token');
const getUser   = () => JSON.parse(localStorage.getItem('bk_user') || 'null');
const setSession = (token, user) => {
  localStorage.setItem('bk_token', token);
  localStorage.setItem('bk_user', JSON.stringify(user));
};
const clearSession = () => {
  localStorage.removeItem('bk_token');
  localStorage.removeItem('bk_user');
};

// ── Request base ─────────────────────────────────────────────────
async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  const data = await response.json();

  if (!response.ok) {
    const msg = data.message || `Error ${response.status}`;
    throw { status: response.status, message: msg, errors: data.errors };
  }
  return data;
}

// ── Auth ─────────────────────────────────────────────────────────
const Auth = {
  async register(payload) {
    const res = await request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    setSession(res.data.token, res.data.user);
    return res;
  },
  async login(email, password) {
    const res = await request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    setSession(res.data.token, res.data.user);
    return res;
  },
  async me() {
    return request('/auth/me');
  },
  async updateProfile(payload) {
    return request('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) });
  },
  logout() {
    clearSession();
    window.location.href = '/frontend/index.html';
  },
  isLoggedIn() {
    return !!getToken();
  },
};

// ── Citas ─────────────────────────────────────────────────────────
const Appointments = {
  getAll(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return request(`/appointments${qs ? '?' + qs : ''}`);
  },
  getById(id)       { return request(`/appointments/${id}`); },
  create(payload)   { return request('/appointments', { method: 'POST', body: JSON.stringify(payload) }); },
  update(id, data)  { return request(`/appointments/${id}`, { method: 'PUT', body: JSON.stringify(data) }); },
  cancel(id)        { return request(`/appointments/${id}`, { method: 'DELETE' }); },
  availability(barberoId, fecha, servicioId) {
    const qs = new URLSearchParams({ barberoId, fecha, ...(servicioId ? { servicioId } : {}) });
    return request(`/appointments/availability?${qs}`);
  },
};

// ── Barberos ──────────────────────────────────────────────────────
const Barbers = {
  getAll()      { return request('/barbers'); },
  getById(id)   { return request(`/barbers/${id}`); },
  update(id, d) { return request(`/barbers/${id}`, { method: 'PUT', body: JSON.stringify(d) }); },
};

// ── Servicios ─────────────────────────────────────────────────────
const Services = {
  getAll(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return request(`/services${qs ? '?' + qs : ''}`);
  },
  getById(id)     { return request(`/services/${id}`); },
  create(payload) { return request('/services', { method: 'POST', body: JSON.stringify(payload) }); },
  update(id, d)   { return request(`/services/${id}`, { method: 'PUT', body: JSON.stringify(d) }); },
  remove(id)      { return request(`/services/${id}`, { method: 'DELETE' }); },
};

// ── Exportar ──────────────────────────────────────────────────────
window.BK = { Auth, Appointments, Barbers, Services, getUser };
