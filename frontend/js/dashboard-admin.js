// ================================================================
//  dashboard-admin.js
// ================================================================
document.addEventListener('DOMContentLoaded', async () => {
  const user = Utils.requireAuth(['admin']);
  if (!user) return;

  document.querySelectorAll('.user-name').forEach(el => el.textContent = user.nombre);

  // ── Navegación ─────────────────────────────────────────────
  const navLinks = document.querySelectorAll('[data-section]');
  const sections = document.querySelectorAll('.section');

  function showSection(id) {
    sections.forEach(s => s.classList.toggle('section--active', s.id === id));
    navLinks.forEach(l => l.classList.toggle('active', l.dataset.section === id));
  }

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const sec = link.dataset.section;
      showSection(sec);
      if (sec === 'citas')     loadAllCitas();
      if (sec === 'servicios') loadServicios();
      if (sec === 'barberos')  loadBarberos();
    });
  });

  document.getElementById('btn-logout')?.addEventListener('click', () => BK.Auth.logout());

  showSection('resumen');
  loadResumen();

  // ═══════════════════════════════════════════════════════════
  //  RESUMEN / DASHBOARD
  // ═══════════════════════════════════════════════════════════
  async function loadResumen() {
    try {
      const [citasRes, barberosRes, serviciosRes] = await Promise.all([
        BK.Appointments.getAll(),
        BK.Barbers.getAll(),
        BK.Services.getAll(),
      ]);

      const hoy = new Date().toISOString().split('T')[0];
      const citas = citasRes.data.citas;
      const citasHoy = citas.filter(c => c.fecha === hoy);

      document.getElementById('stat-total-hoy').textContent    = citasHoy.length;
      document.getElementById('stat-total-mes').textContent    = citas.length;
      document.getElementById('stat-barberos').textContent     = barberosRes.data.total;
      document.getElementById('stat-servicios').textContent    = serviciosRes.data.total;

      const ingresos = citas
        .filter(c => c.estado === 'completada')
        .reduce((acc, c) => acc + parseFloat(c.precioFinal || 0), 0);
      document.getElementById('stat-ingresos').textContent = Utils.formatCurrency(ingresos);

      // Citas de hoy en tabla resumen
      renderResumenCitas(citasHoy);
    } catch (err) {
      Utils.showToast('Error cargando resumen', 'error');
    }
  }

  function renderResumenCitas(citas) {
    const tbody = document.getElementById('resumen-citas-body');
    if (!tbody) return;
    if (!citas.length) { tbody.innerHTML = '<tr><td colspan="5" class="empty-cell">Sin citas hoy</td></tr>'; return; }
    tbody.innerHTML = citas.map(c => `
      <tr>
        <td>${c.cliente?.nombre || '—'}</td>
        <td>${c.servicio?.nombre || '—'}</td>
        <td>${c.barbero?.usuario?.nombre || '—'}</td>
        <td>${Utils.formatTime(c.horaInicio)}</td>
        <td>${Utils.statusBadge(c.estado)}</td>
      </tr>
    `).join('');
  }

  // ═══════════════════════════════════════════════════════════
  //  TODAS LAS CITAS
  // ═══════════════════════════════════════════════════════════
  async function loadAllCitas(params = {}) {
    const tbody = document.getElementById('citas-tbody');
    tbody.innerHTML = '<tr><td colspan="7" class="loading-cell"><span class="spinner"></span></td></tr>';
    try {
      const res = await BK.Appointments.getAll(params);
      if (!res.data.citas.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-cell">Sin citas</td></tr>';
        return;
      }
      tbody.innerHTML = res.data.citas.map(c => `
        <tr>
          <td>#${c.id}</td>
          <td>${c.cliente?.nombre || '—'}</td>
          <td>${c.servicio?.nombre || '—'}</td>
          <td>${c.barbero?.usuario?.nombre || '—'}</td>
          <td>${Utils.formatDate(c.fecha)} ${Utils.formatTime(c.horaInicio)}</td>
          <td>${Utils.statusBadge(c.estado)}</td>
          <td class="actions-cell">
            <select class="select-estado" data-id="${c.id}">
              ${['pendiente','confirmada','en_progreso','completada','cancelada'].map(e =>
                `<option value="${e}" ${c.estado===e?'selected':''}>${e}</option>`
              ).join('')}
            </select>
          </td>
        </tr>
      `).join('');

      tbody.querySelectorAll('.select-estado').forEach(sel => {
        sel.addEventListener('change', async () => {
          try {
            await BK.Appointments.update(sel.dataset.id, { estado: sel.value });
            Utils.showToast('Estado actualizado');
          } catch (err) { Utils.showToast(err.message, 'error'); }
        });
      });
    } catch { tbody.innerHTML = '<tr><td colspan="7" class="empty-cell">Error al cargar</td></tr>'; }
  }

  document.getElementById('filter-fecha')?.addEventListener('change', (e) => {
    loadAllCitas(e.target.value ? { fecha: e.target.value } : {});
  });

  // ═══════════════════════════════════════════════════════════
  //  SERVICIOS
  // ═══════════════════════════════════════════════════════════
  async function loadServicios() {
    const tbody = document.getElementById('servicios-tbody');
    tbody.innerHTML = '<tr><td colspan="5" class="loading-cell"><span class="spinner"></span></td></tr>';
    try {
      const res = await BK.Services.getAll();
      tbody.innerHTML = res.data.servicios.map(s => `
        <tr>
          <td>${s.nombre}</td>
          <td>${s.categoria}</td>
          <td>${s.duracionMin} min</td>
          <td>${Utils.formatCurrency(s.precio)}</td>
          <td class="actions-cell">
            <button class="btn btn--sm btn--outline btn-edit-servicio" data-id="${s.id}" data-nombre="${s.nombre}" data-precio="${s.precio}" data-duracion="${s.duracionMin}" data-cat="${s.categoria}" data-desc="${s.descripcion||''}">Editar</button>
            <button class="btn btn--sm btn--danger btn-del-servicio" data-id="${s.id}">Eliminar</button>
          </td>
        </tr>
      `).join('');

      tbody.querySelectorAll('.btn-edit-servicio').forEach(btn => {
        btn.addEventListener('click', () => openServiceModal(btn.dataset));
      });
      tbody.querySelectorAll('.btn-del-servicio').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!confirm('¿Eliminar este servicio?')) return;
          try { await BK.Services.remove(btn.dataset.id); Utils.showToast('Servicio eliminado'); loadServicios(); }
          catch (err) { Utils.showToast(err.message, 'error'); }
        });
      });
    } catch { tbody.innerHTML = '<tr><td colspan="5" class="empty-cell">Error</td></tr>'; }
  }

  function openServiceModal(data = {}) {
    document.getElementById('svc-id').value           = data.id || '';
    document.getElementById('svc-nombre').value       = data.nombre || '';
    document.getElementById('svc-precio').value       = data.precio || '';
    document.getElementById('svc-duracion').value     = data.duracion || 30;
    document.getElementById('svc-categoria').value    = data.cat || 'corte';
    document.getElementById('svc-descripcion').value  = data.desc || '';
    Utils.openModal('modal-servicio');
  }

  document.getElementById('btn-nuevo-servicio')?.addEventListener('click', () => openServiceModal());
  document.getElementById('btn-close-svc-modal')?.addEventListener('click', () => Utils.closeModal('modal-servicio'));

  document.getElementById('form-servicio')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('svc-id').value;
    const payload = {
      nombre:      document.getElementById('svc-nombre').value,
      precio:      parseFloat(document.getElementById('svc-precio').value),
      duracionMin: parseInt(document.getElementById('svc-duracion').value),
      categoria:   document.getElementById('svc-categoria').value,
      descripcion: document.getElementById('svc-descripcion').value,
    };
    const btn = e.target.querySelector('[type=submit]');
    Utils.showLoading(btn);
    try {
      if (id) await BK.Services.update(id, payload);
      else    await BK.Services.create(payload);
      Utils.showToast(id ? 'Servicio actualizado' : 'Servicio creado');
      Utils.closeModal('modal-servicio');
      loadServicios();
    } catch (err) { Utils.showToast(err.message, 'error'); }
    finally { Utils.hideLoading(btn); }
  });

  // ═══════════════════════════════════════════════════════════
  //  BARBEROS
  // ═══════════════════════════════════════════════════════════
  async function loadBarberos() {
    const container = document.getElementById('barberos-list');
    container.innerHTML = '<div class="loading-spinner-center"><span class="spinner spinner--lg"></span></div>';
    try {
      const res = await BK.Barbers.getAll();
      container.innerHTML = '';
      res.data.barberos.forEach(b => {
        const card = document.createElement('div');
        card.className = 'barber-card';
        card.innerHTML = `
          <div class="barber-card__avatar">${b.usuario.nombre.charAt(0).toUpperCase()}</div>
          <div class="barber-card__info">
            <h3>${b.usuario.nombre}</h3>
            <p>${b.especialidad}</p>
            <small>📞 ${b.usuario.telefono || '—'}</small>
            <small>🕐 ${b.horarioInicio} – ${b.horarioFin}</small>
          </div>
        `;
        container.appendChild(card);
      });
    } catch { container.innerHTML = '<p class="empty-msg">Error al cargar barberos.</p>'; }
  }
});
