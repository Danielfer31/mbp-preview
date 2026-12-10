// Carrusel del hero: cambia de foto cada 5 s, se pausa con el mouse encima o con foco de teclado,
// y no avanza solo si la persona prefiere menos movimiento.
const INTERVAL_MS = 5000;

const root = document.querySelector('[data-hero-carousel]');

if (root) {
  const slides = Array.from(root.querySelectorAll('[data-slide]'));
  const dots = Array.from(root.querySelectorAll('[data-dot]'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let timer = null;

  const show = (index) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === current;
      slide.dataset.active = String(active);
      slide.setAttribute('aria-hidden', String(!active));
    });
    dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === current)));
  };

  const stop = () => {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  };

  const start = () => {
    stop();
    if (reducedMotion.matches || slides.length < 2 || document.hidden) return;
    timer = window.setInterval(() => show(current + 1), INTERVAL_MS);
  };

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      show(Number(dot.dataset.dot));
      start();
    });
  });

  // Solo se pausa con un mouse real encima o con foco de teclado. Un toque en el celular
  // no debe frenar el avance automatico.
  root.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') stop();
  });
  root.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') start();
  });
  root.addEventListener('focusin', (event) => {
    if (event.target.matches(':focus-visible')) stop();
  });
  root.addEventListener('focusout', start);
  document.addEventListener('visibilitychange', start);
  reducedMotion.addEventListener('change', start);

  start();
}
