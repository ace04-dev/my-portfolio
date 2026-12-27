/**
 * Ace Portfolio — Persistent Nocturnal Sakura Petals & Seamless Page Router
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initSakuraCanvas();
  initPageFeatures();
  initSeamlessRouter();
});

function initPageFeatures() {
  initProjectFilters();
  initContactForm();
  initCopyEmail();
  initScrollReveal();
}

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
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };

  resize();
  window.addEventListener('resize', resize);

  const petalCount = Math.min(26, Math.max(14, Math.floor(window.innerWidth / 60)));

  function createPetal(c, randomY = false) {
    const isSageLeaf = Math.random() < 0.22;
    return {
      x: Math.random() * c.width,
      y: randomY ? Math.random() * c.height : -20,
      size: 4.5 + Math.random() * 5.5,
      speedY: 0.42 + Math.random() * 0.72,
      speedX: -0.3 + Math.random() * 0.6,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.018,
      alpha: 0.24 + Math.random() * 0.34,
      color: isSageLeaf ? '132, 156, 138' : '223, 160, 176',
    };
  }

  let petals;
  try {
    const saved = sessionStorage.getItem('ace_petals_state');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        petals = parsed;
      }
    }
  } catch {
    // Ignore storage errors
  }

  if (!petals) {
    petals = Array.from({ length: petalCount }, () => createPetal(canvas, true));
  }

  // Fallback persistence if full-page navigation happens (e.g., file:// mode)
  window.addEventListener('beforeunload', () => {
    try {
      sessionStorage.setItem('ace_petals_state', JSON.stringify(petals));
    } catch {
      // Ignore storage errors
    }
  });

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.y += p.speedY;
      p.x += p.speedX + Math.sin(p.y * 0.015) * 0.32;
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
      ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(render);
  }

  render();
}

function initSeamlessRouter() {
  if (window.location.protocol === 'file:') return;

  const updateActiveNav = (targetUrl) => {
    const targetPath = new URL(targetUrl, window.location.href).pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach((a) => {
      const linkPath = new URL(a.href, window.location.href).pathname.split('/').pop() || 'index.html';
      a.classList.toggle('active', linkPath === targetPath);
    });
  };

  const navigateTo = async (url, push = true) => {
    const currentMain = document.querySelector('main');
    if (!currentMain) {
      window.location.href = url;
      return;
    }

    currentMain.classList.add('is-swapping');

    try {
      const res = await fetch(url, { headers: { 'X-Requested-With': 'portfolio-router' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const nextMain = doc.querySelector('main');
      if (!nextMain) throw new Error('Missing <main>');

      currentMain.replaceWith(nextMain);
      document.title = doc.title;
      updateActiveNav(url);

      if (push) {
        history.pushState({ url }, '', url);
      }

      window.scrollTo({ top: 0, behavior: 'instant' });
      initPageFeatures();
    } catch {
      window.location.href = url;
    }
  };

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;
    if (link.target === '_blank' || link.hasAttribute('download')) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:')) return;

    const dest = new URL(link.href, window.location.href);
    if (dest.origin !== window.location.origin) return;

    e.preventDefault();
    if (dest.href === window.location.href) return;
    navigateTo(dest.href, true);
  });

  window.addEventListener('popstate', () => {
    navigateTo(window.location.href, false);
  });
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
    { threshold: 0.1 }
  );

  items.forEach((el) => observer.observe(el));
}
