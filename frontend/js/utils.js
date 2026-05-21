// ================================================================
//  utils.js — Utilidades compartidas del frontend BarberKing
// ================================================================

// ── Guard de autenticación ────────────────────────────────────────
function requireAuth(allowedRoles = []) {
  const user = BK.getUser();
  if (!BK.Auth.isLoggedIn() || !user) {
    window.location.href = '/index.html';
    return null;
  }
  if (allowedRoles.length && !allowedRoles.includes(user.rol)) {
    alert('No tienes permisos para acceder a esta página.');
    window.location.href = '/index.html';
    return null;
  }
  return user;
}

// ── Redirigir si ya está logueado ────────────────────────────────
function redirectIfLoggedIn() {
  if (BK.Auth.isLoggedIn()) {
    const user = BK.getUser();
    redirectByRole(user.rol);
  }
}

function redirectByRole(rol) {
  const routes = {
    admin:   'pages/dashboard-admin.html',
    barbero: 'pages/dashboard-barbero.html',
    cliente: 'pages/dashboard-cliente.html',
  };
  window.location.href = routes[rol] || '*/frontend/index.html';
}

// ── Toast / Notificaciones ────────────────────────────────────────
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container') || createToastContainer();
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `
    <span class="toast__icon">${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span>
    <span class="toast__msg">${message}</span>
  `;
  container.appendChild(toast);
  setTimeout(() => toast.classList.add('toast--show'), 10);
  setTimeout(() => {
    toast.classList.remove('toast--show');
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}

function createToastContainer() {
  const div = document.createElement('div');
  div.id = 'toast-container';
  document.body.appendChild(div);
  return div;
}

// ── Formateo de datos ─────────────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(amount);
}

function formatTime(time) {
  if (!time) return '—';
  const [h, m] = time.split(':');
  const hour = parseInt(h);
  return `${hour > 12 ? hour - 12 : hour}:${m} ${hour >= 12 ? 'PM' : 'AM'}`;
}

// ── Badge de estado ───────────────────────────────────────────────
const STATUS_CONFIG = {
  pendiente:    { label: 'Pendiente',    class: 'badge--warning' },
  confirmada:   { label: 'Confirmada',   class: 'badge--info' },
  en_progreso:  { label: 'En progreso',  class: 'badge--primary' },
  completada:   { label: 'Completada',   class: 'badge--success' },
  cancelada:    { label: 'Cancelada',    class: 'badge--danger' },
};

function statusBadge(estado) {
  const cfg = STATUS_CONFIG[estado] || { label: estado, class: 'badge--secondary' };
  return `<span class="badge ${cfg.class}">${cfg.label}</span>`;
}

// ── Loading overlay ───────────────────────────────────────────────
function showLoading(el) {
  if (el) { el.disabled = true; el.dataset.original = el.innerHTML; el.innerHTML = '<span class="spinner"></span>'; }
}
function hideLoading(el) {
  if (el) { el.disabled = false; el.innerHTML = el.dataset.original || el.innerHTML; }
}

// ── Modal helper ──────────────────────────────────────────────────
function openModal(id)  { document.getElementById(id)?.classList.add('modal--open'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('modal--open'); }

// Cerrar modal al hacer clic fuera
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal')) closeModal(e.target.id);
});

window.Utils = { requireAuth, redirectIfLoggedIn, redirectByRole, showToast, formatDate, formatCurrency, formatTime, statusBadge, showLoading, hideLoading, openModal, closeModal };
