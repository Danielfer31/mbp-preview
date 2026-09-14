function initSplash() {
  const splash = document.getElementById('splash');
  if (!(splash instanceof HTMLElement)) return;
  const splashElement = splash;
  if (splashElement.dataset.initialized === 'true') return;
  splashElement.dataset.initialized = 'true';

  try {
    if (sessionStorage.getItem('splash-seen')) {
      splashElement.style.display = 'none';
      return;
    }
  } catch {
    // Si el almacenamiento está bloqueado, el splash sigue siendo descartable.
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let dismissed = false;
  let mouseDismissRegistered = false;

  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    if (mouseDismissRegistered) {
      document.removeEventListener('mousemove', dismiss);
    }
    splashElement.classList.add('is-exiting');

    window.setTimeout(() => {
      splashElement.style.display = 'none';
      try {
        sessionStorage.setItem('splash-seen', '1');
      } catch {
        // La preferencia de sesión no es necesaria para la seguridad del sitio.
      }
    }, 650);
  }

  splashElement.classList.add('splash--animate');
  splashElement.addEventListener('click', dismiss, { once: true });

  const mousemoveDelay = reducedMotion ? 500 : 1800;
  window.setTimeout(() => {
    if (dismissed) return;
    mouseDismissRegistered = true;
    document.addEventListener('mousemove', dismiss, { once: true });
  }, mousemoveDelay);

  window.setTimeout(dismiss, 6000);
}

document.addEventListener('astro:page-load', initSplash);
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSplash, { once: true });
} else {
  initSplash();
}
