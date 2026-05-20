// ================================================================
//  dashboard-cliente.js
// ================================================================
document.addEventListener('DOMContentLoaded', async () => {
  const user = Utils.requireAuth(['cliente']);
  if (!user) return;

  // Poblar nombre en navbar
  document.querySelectorAll('.user-name').forEach(el => el.textContent = user.nombre);

  // ── Navegación por secciones ──────────────────────────────
  const navLinks = document.querySelectorAll('[data-section]');
  const sections = document.querySelectorAll('.section');

  function showSection(id) {
    sections.forEach(s => s.classList.toggle('section--active', s.id === id));
    navLinks.forEach(l => l.classList.toggle('active', l.dataset.section === id));
  }

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      showSection(link.dataset.section);
      if (link.dataset.section === 'mis-citas') loadMisCitas();
    });
  });

  showSection('nueva-cita');

  // ── Logout ────────────────────────────────────────────────
  document.getElementById('btn-logout')?.addEventListener('click', () => BK.Auth.logout());

  // ═══════════════════════════════════════════════════════════
  //  SECCIÓN: NUEVA CITA
  // ═══════════════════════════════════════════════════════════
  const selServicio = document.getElementById('sel-servicio');
  const selBarbero  = document.getElementById('sel-barbero');
  const selFecha    = document.getElementById('sel-fecha');
  const slotsGrid   = document.getElementById('slots-grid');
  const formCita    = document.getElementById('form-nueva-cita');
  let   selectedSlot = null;

  // Fecha mínima = hoy
  selFecha.min = new Date().toISOString().split('T')[0];

  // Cargar servicios
  async function loadServicios() {
    try {
      const res = await BK.Services.getAll();
      selServicio.innerHTML = '<option value="">Selecciona un servicio</option>';
      res.data.servicios.forEach(s => {
        selServicio.innerHTML += `<option value="${s.id}" data-duracion="${s.duracionMin}">
          ${s.nombre} — ${Utils.formatCurrency(s.precio)} (${s.duracionMin} min)
        </option>`;
      });
    } catch { Utils.showToast('Error al cargar servicios', 'error'); }
  }

  // Cargar barberos
  async function loadBarberos() {
    try {
      const res = await BK.Barbers.getAll();
      selBarbero.innerHTML = '<option value="">Selecciona un barbero</option>';
      res.data.barberos.forEach(b => {
        selBarbero.innerHTML += `<option value="${b.id}">${b.usuario.nombre} — ${b.especialidad}</option>`;
      });
    } catch { Utils.showToast('Error al cargar barberos', 'error'); }
  }

  // Cargar disponibilidad
  async function loadSlots() {
    const barberoId  = selBarbero.value;
    const fecha      = selFecha.value;
    const servicioId = selServicio.value;
    if (!barberoId || !fecha) return;

    slotsGrid.innerHTML = '<p class="slots-loading">Cargando horarios...</p>';
    selectedSlot = null;

    try {
      const res = await BK.Appointments.availability(barberoId, fecha, servicioId || undefined);
      renderSlots(res.data.slots);
    } catch (err) {
      slotsGrid.innerHTML = `<p class="slots-empty">${err.message}</p>`;
    }
  }

  function renderSlots(slots) {
    if (!slots.length) { slotsGrid.innerHTML = '<p class="slots-empty">Sin horarios disponibles</p>'; return; }
    slotsGrid.innerHTML = '';
    slots.forEach(slot => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `slot-btn ${slot.disponible ? 'slot-btn--available' : 'slot-btn--busy'}`;
      btn.disabled = !slot.disponible;
      btn.textContent = Utils.formatTime(slot.horaInicio);
      btn.dataset.hora = slot.horaInicio;
      btn.addEventListener('click', () => {
        document.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('slot-btn--selected'));
        btn.classList.add('slot-btn--selected');
        selectedSlot = slot.horaInicio;
        document.getElementById('selected-time').textContent = Utils.formatTime(slot.horaInicio);
      });
      slotsGrid.appendChild(btn);
    });
  }

  [selBarbero, selFecha, selServicio].forEach(el => el.addEventListener('change', loadSlots));

  // Confirmar cita
  formCita?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!selectedSlot) { Utils.showToast('Selecciona un horario', 'error'); return; }
    const btn = formCita.querySelector('[type=submit]');
    Utils.showLoading(btn);
    try {
      await BK.Appointments.create({
        barberoId:  parseInt(selBarbero.value),
        servicioId: parseInt(selServicio.value),
        fecha:      selFecha.value,
        horaInicio: selectedSlot,
        notas:      document.getElementById('notas').value,
      });
      Utils.showToast('¡Cita agendada exitosamente!');
      formCita.reset();
      slotsGrid.innerHTML = '';
      selectedSlot = null;
      document.getElementById('selected-time').textContent = '—';
      showSection('mis-citas');
      loadMisCitas();
    } catch (err) {
      Utils.showToast(err.message || 'Error al agendar', 'error');
    } finally {
      Utils.hideLoading(btn);
    }
  });

  // ═══════════════════════════════════════════════════════════
  //  SECCIÓN: MIS CITAS
  // ═══════════════════════════════════════════════════════════
  async function loadMisCitas() {
    const container = document.getElementById('mis-citas-list');
    container.innerHTML = '<div class="loading-spinner-center"><span class="spinner spinner--lg"></span></div>';
    try {
      const res = await BK.Appointments.getAll();
      renderCitas(res.data.citas, container);
    } catch { container.innerHTML = '<p class="empty-msg">Error al cargar citas.</p>'; }
  }

  function renderCitas(citas, container) {
    if (!citas.length) { container.innerHTML = '<p class="empty-msg">No tienes citas registradas.</p>'; return; }
    container.innerHTML = '';
    citas.forEach(cita => {
      const card = document.createElement('div');
      card.className = 'cita-card';
      card.innerHTML = `
        <div class="cita-card__header">
          <div>
            <h3 class="cita-card__servicio">${cita.servicio?.nombre || '—'}</h3>
            <p class="cita-card__barbero">✂ ${cita.barbero?.usuario?.nombre || '—'}</p>
          </div>
          ${Utils.statusBadge(cita.estado)}
        </div>
        <div class="cita-card__body">
          <span>📅 ${Utils.formatDate(cita.fecha)}</span>
          <span>🕐 ${Utils.formatTime(cita.horaInicio)} – ${Utils.formatTime(cita.horaFin)}</span>
          <span>💰 ${Utils.formatCurrency(cita.precioFinal)}</span>
        </div>
        ${cita.notas ? `<p class="cita-card__notas">📝 ${cita.notas}</p>` : ''}
        ${['pendiente','confirmada'].includes(cita.estado) ? `
          <button class="btn btn--danger btn--sm btn-cancel" data-id="${cita.id}">Cancelar cita</button>
        ` : ''}
      `;
      container.appendChild(card);
    });

    container.querySelectorAll('.btn-cancel').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('¿Cancelar esta cita?')) return;
        try {
          await BK.Appointments.cancel(btn.dataset.id);
          Utils.showToast('Cita cancelada.');
          loadMisCitas();
        } catch (err) { Utils.showToast(err.message, 'error'); }
      });
    });
  }

  // Init
  await loadServicios();
  await loadBarberos();
});
