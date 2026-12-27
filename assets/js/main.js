/**
 * Ace Portfolio — Interactive UI & Nocturnal Sakura Petals
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initSakuraCanvas();
  initProjectFilters();
  initContactForm();
  initCopyEmail();
  initScrollReveal();
});

function initMobileNav() {
  const btn = document.querySelector('.mobile-menu-btn');
  const nav = document.querySelector('.nav-links');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('open');
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
}

function initSakuraCanvas() {
  const canvas = document.getElementById('sakura-canvas');
  const toggleBtn = document.getElementById('petal-toggle');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let petalsEnabled = localStorage.getItem('ace_petals') !== 'off';
  let animationId = null;

  const syncToggleUI = () => {
    canvas.classList.toggle('is-hidden', !petalsEnabled);
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(petalsEnabled));
      const label = toggleBtn.querySelector('.petal-label');
      if (label) label.textContent = petalsEnabled ? 'Petals: On' : 'Petals: Off';
    }
  };

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };

  resize();
  window.addEventListener('resize', resize);

  const petalCount = Math.min(26, Math.max(14, Math.floor(window.innerWidth / 60)));
  const petals = Array.from({ length: petalCount }, () => createPetal(canvas, true));

  function createPetal(c, randomY = false) {
    const isSageLeaf = Math.random() < 0.22;
    return {
      x: Math.random() * c.width,
      y: randomY ? Math.random() * c.height : -20,
      size: 5 + Math.random() * 6,
      speedY: 0.45 + Math.random() * 0.75,
      speedX: -0.35 + Math.random() * 0.65,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.02,
      alpha: 0.25 + Math.random() * 0.35,
      color: isSageLeaf ? '143, 168, 149' : '232, 155, 174',
    };
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (petalsEnabled) {
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.y * 0.015) * 0.35;
        p.angle += p.spin;

        if (p.y > canvas.height + 24 || p.x < -30 || p.x > canvas.width + 30) {
          petals[i] = createPetal(canvas, false);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    animationId = requestAnimationFrame(render);
  }

  syncToggleUI();
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    render();
  } else {
    petalsEnabled = false;
    syncToggleUI();
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      petalsEnabled = !petalsEnabled;
      localStorage.setItem('ace_petals', petalsEnabled ? 'on' : 'off');
      syncToggleUI();
      if (petalsEnabled && !animationId) {
        render();
      }
    });
  }
}

function initProjectFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');
  if (!buttons.length || !cards.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      cards.forEach((card) => {
        const categories = (card.dataset.category || '').split(' ');
        const match = filter === 'all' || categories.includes(filter);
        card.classList.toggle('is-hidden', !match);
      });
    });
  });
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  if (!form || !feedback) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('#name')?.value.trim();
    const email = form.querySelector('#email')?.value.trim();
    const message = form.querySelector('#message')?.value.trim();

    if (!name || !email || !message) return;

    feedback.textContent = `Thanks, ${name}! Your message has been staged locally (static demo). You can also reach Ace directly via email.`;
    feedback.classList.add('show');
    form.reset();
  });
}

function initCopyEmail() {
  const copyBtn = document.getElementById('copy-email-btn');
  if (!copyBtn) return;

  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.email || 'ace.lozabe2@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      const orig = copyBtn.textContent;
      copyBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyBtn.textContent = orig;
      }, 1800);
    } catch {
      copyBtn.textContent = email;
    }
  });
}

function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  items.forEach((el) => observer.observe(el));
}
