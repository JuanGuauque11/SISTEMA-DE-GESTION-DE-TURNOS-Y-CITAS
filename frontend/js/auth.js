// ================================================================
//  auth.js — Login y registro
// ================================================================

document.addEventListener('DOMContentLoaded', () => {
  Utils.redirectIfLoggedIn();

  const loginForm    = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const tabBtns      = document.querySelectorAll('.tab-btn');
  const tabPanels    = document.querySelectorAll('.tab-panel');

  // ── Tabs ──────────────────────────────────────────────────
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
    });
  });

  // ── Login ─────────────────────────────────────────────────
  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = loginForm.querySelector('button[type=submit]');
    Utils.showLoading(btn);
    clearErrors(loginForm);

    try {
      const email    = loginForm.querySelector('#login-email').value.trim();
      const password = loginForm.querySelector('#login-password').value;
      const res = await BK.Auth.login(email, password);
      Utils.showToast(`Bienvenido, ${res.data.user.nombre}!`);
      setTimeout(() => Utils.redirectByRole(res.data.user.rol), 600);
    } catch (err) {
      Utils.showToast(err.message || 'Error al iniciar sesión', 'error');
    } finally {
      Utils.hideLoading(btn);
    }
  });

  // ── Register ──────────────────────────────────────────────
  registerForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = registerForm.querySelector('button[type=submit]');
    Utils.showLoading(btn);
    clearErrors(registerForm);

    try {
      const payload = {
        nombre:   registerForm.querySelector('#reg-nombre').value.trim(),
        email:    registerForm.querySelector('#reg-email').value.trim(),
        password: registerForm.querySelector('#reg-password').value,
        telefono: registerForm.querySelector('#reg-telefono').value.trim(),
        rol:      registerForm.querySelector('#reg-rol').value,
      };
      const res = await BK.Auth.register(payload);
      Utils.showToast('¡Cuenta creada! Redirigiendo...');
      setTimeout(() => Utils.redirectByRole(res.data.user.rol), 800);
    } catch (err) {
      if (err.errors) {
        err.errors.forEach(e => showFieldError(registerForm, e.path, e.msg));
      }
      Utils.showToast(err.message || 'Error al registrarse', 'error');
    } finally {
      Utils.hideLoading(btn);
    }
  });

  function clearErrors(form) {
    form.querySelectorAll('.field-error').forEach(el => el.textContent = '');
  }

  function showFieldError(form, field, msg) {
    const el = form.querySelector(`[data-error="${field}"]`);
    if (el) el.textContent = msg;
  }
});
