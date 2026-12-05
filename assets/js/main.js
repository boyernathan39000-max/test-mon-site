/* =====================================================================
   LYON COUNTRY HOUSE — interactions
   ===================================================================== */
(function () {
  'use strict';

  const OCTORATE = 'https://book.octorate.com/octobook/site/reservation/index.xhtml?codice=886638';

  /* ---------- Header : état au scroll ---------- */
  const header = document.querySelector('.header');
  const onScroll = () => {
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menu mobile ---------- */
  const burger = document.querySelector('.burger');
  const navLinks = document.querySelector('.nav__links');
  if (burger) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('open');
      navLinks.classList.toggle('open');
      document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });
    navLinks.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', () => {
        burger.classList.remove('open');
        navLinks.classList.remove('open');
        document.body.style.overflow = '';
      })
    );
  }

  /* ---------- Reveal au scroll (IntersectionObserver) ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const el = e.target;
          // décalage en cascade pour les conteneurs [data-stagger]
          if (el.hasAttribute('data-stagger')) {
            [...el.children].forEach((child, i) => {
              child.style.transitionDelay = `${i * 90}ms`;
            });
          }
          el.classList.add('in');
          io.unobserve(el);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
  );
  document
    .querySelectorAll('[data-reveal],[data-stagger],.reveal-img')
    .forEach((el) => io.observe(el));

  /* ---------- Parallax hero ---------- */
  const heroImg = document.querySelector('.hero__media img');
  if (heroImg && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener(
      'scroll',
      () => {
        const y = window.scrollY;
        if (y < window.innerHeight) heroImg.style.transform = `translateY(${y * 0.28}px) scale(1.05)`;
      },
      { passive: true }
    );
  }

  /* ---------- Compteurs animés ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const dur = 1600;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = target % 1 === 0 ? Math.round(target * eased) : (target * eased).toFixed(1);
        el.textContent = val + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      cio.unobserve(el);
    });
  }, { threshold: 0.6 });
  counters.forEach((c) => cio.observe(c));

  /* ---------- Réservation -> Octorate ---------- */
  const bookingForm = document.querySelector('#booking');
  if (bookingForm) {
    // date min = aujourd'hui
    const today = new Date().toISOString().split('T')[0];
    const arr = bookingForm.querySelector('[name="arrival"]');
    const dep = bookingForm.querySelector('[name="departure"]');
    if (arr) arr.min = today;
    if (dep) dep.min = today;
    if (arr) arr.addEventListener('change', () => { if (dep) dep.min = arr.value; });
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      window.open(OCTORATE, '_blank', 'noopener');
    });
  }
  // tous les boutons "Réserver"
  document.querySelectorAll('[data-book]').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.preventDefault();
      window.open(OCTORATE, '_blank', 'noopener');
    })
  );

  /* ---------- Modales hébergements ---------- */
  const modal = document.querySelector('#modal');
  const modalBox = modal ? modal.querySelector('.modal__box') : null;

  const ICON = {
    person: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    area: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 3h18v18H3z"/><path d="M3 9h18M9 3v18"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m20 6-11 11-5-5"/></svg>',
  };

  function openModal(data) {
    if (!modal) return;
    const amen = data.amenities.map((a) => `<li>${ICON.check}<span>${a}</span></li>`).join('');
    modalBox.innerHTML = `
      <button class="modal__close" aria-label="Fermer">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
      <div class="modal__hero"><img src="${data.img}" alt="${data.name}"></div>
      <div class="modal__content">
        <span class="eyebrow">Hébergement</span>
        <h3>${data.name}</h3>
        <div class="modal__tags">
          <span>${ICON.person}${data.guests} personnes</span>
          <span>${ICON.area}${data.size}</span>
        </div>
        <p class="lead">${data.long}</p>
        <h4 style="font-size:1.2rem;margin:26px 0 4px">Équipements &amp; services</h4>
        <ul class="modal__amen">${amen}</ul>
        <div class="modal__foot">
          <div class="price"><span>À partir de </span><b>${data.price}€</b><span> / nuit</span></div>
          <button class="btn btn-primary" data-book>Vérifier les disponibilités</button>
        </div>
      </div>`;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    modalBox.querySelector('.modal__close').addEventListener('click', closeModal);
    modalBox.querySelector('[data-book]').addEventListener('click', (e) => {
      e.preventDefault();
      window.open(OCTORATE, '_blank', 'noopener');
    });
  }
  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
  if (modal) {
    modal.querySelector('.modal__overlay').addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }

  document.querySelectorAll('.card[data-acco]').forEach((card) => {
    card.addEventListener('click', () => {
      try {
        openModal(JSON.parse(card.dataset.acco));
      } catch (err) {}
    });
  });

  /* ---------- Année footer ---------- */
  const y = document.querySelector('#year');
  if (y) y.textContent = new Date().getFullYear();
})();
