/**
 * Online Course Landing Page — Scripts
 * Created by: lautandigital.id
 * Website: https://lautandigital.id
 */

'use strict';

/* ──────────────────────────────────────────
   NAVBAR: scroll effect & mobile toggle
────────────────────────────────────────── */
(function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    const open = hamburger.classList.toggle('open');
    navLinks.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open);
  });

  // Close menu when a link inside is clicked
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });
})();

/* ──────────────────────────────────────────
   BACK TO TOP button
────────────────────────────────────────── */
(function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ──────────────────────────────────────────
   ACCORDION: curriculum & FAQ
────────────────────────────────────────── */
function initAccordion(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.querySelectorAll('.acc-header, .faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.acc-item, .faq-item');
      const isActive = item.classList.contains('active');

      // Close all siblings
      container.querySelectorAll('.acc-item, .faq-item').forEach(el => {
        el.classList.remove('active');
      });

      // Toggle current (allow closing)
      if (!isActive) item.classList.add('active');
    });
  });
}

initAccordion('accordion');
initAccordion('faqAccordion');

/* ──────────────────────────────────────────
   SCROLL ANIMATIONS (lightweight AOS)
────────────────────────────────────────── */
(function initScrollAnimations() {
  if (!('IntersectionObserver' in window)) {
    // Fallback: show everything instantly
    document.querySelectorAll('[data-aos]').forEach(el => {
      el.classList.add('aos-animate');
    });
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el    = entry.target;
        const delay = parseFloat(el.dataset.aosDelay || 0);
        setTimeout(() => el.classList.add('aos-animate'), delay);
        observer.unobserve(el);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px',
  });

  document.querySelectorAll('[data-aos]').forEach(el => observer.observe(el));
})();

/* ──────────────────────────────────────────
   PROGRESS BARS: animate on scroll
────────────────────────────────────────── */
(function initProgressBars() {
  const fills = document.querySelectorAll('.progress-fill');
  if (!fills.length) return;

  // Reset to 0 before animation
  fills.forEach(fill => {
    fill.style.setProperty('--w', '0%');
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target;
        const target = fill.getAttribute('style').match(/--w:\s*([\d.]+%)/);
        if (target) {
          // Short timeout so CSS transition fires
          setTimeout(() => fill.style.setProperty('--w', target[1]), 100);
        }
        observer.unobserve(fill);
      }
    });
  }, { threshold: 0.5 });

  // Store original widths before resetting
  const targets = [];
  fills.forEach(fill => {
    const match = fill.getAttribute('style').match(/--w:\s*([\d.]+%)/);
    targets.push(match ? match[1] : '0%');
    fill.style.setProperty('--w', '0%');
    observer.observe(fill);
  });

  // Reassign targets after reading inline style
  fills.forEach((fill, i) => {
    fill._targetW = targets[i];
  });

  // Override observer to use stored targets
  const obs2 = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target;
        setTimeout(() => fill.style.setProperty('--w', fill._targetW || '0%'), 150);
        obs2.unobserve(fill);
      }
    });
  }, { threshold: 0.4 });

  fills.forEach(fill => obs2.observe(fill));
})();

/* ──────────────────────────────────────────
   COUNTER ANIMATION for stats
────────────────────────────────────────── */
(function initCounters() {
  const counterEls = document.querySelectorAll('.stat-num');
  if (!counterEls.length) return;

  const easeOut = t => 1 - Math.pow(1 - t, 3);

  function animateCounter(el) {
    const rawText  = el.textContent.trim();
    const numMatch = rawText.match(/([\d.]+)/);
    if (!numMatch) return;

    const target   = parseFloat(numMatch[1]);
    const prefix   = rawText.slice(0, numMatch.index);
    const suffix   = rawText.slice(numMatch.index + numMatch[0].length);
    const duration = 1600;
    const start    = performance.now();
    const isFloat  = rawText.includes('.');

    function update(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const current  = target * easeOut(progress);
      const display  = isFloat
        ? current.toFixed(1)
        : Math.round(current).toLocaleString();

      el.textContent = prefix + display + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  counterEls.forEach(el => observer.observe(el));
})();

/* ──────────────────────────────────────────
   SMOOTH ACTIVE NAV LINK on scroll
────────────────────────────────────────── */
(function initActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-links a:not(.btn)');
  if (!sections.length || !links.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(link => {
          const href = link.getAttribute('href');
          link.style.color = href === `#${entry.target.id}`
            ? 'var(--text-primary)'
            : '';
        });
      }
    });
  }, {
    rootMargin: `-${getComputedStyle(document.documentElement).getPropertyValue('--nav-h')} 0px -60% 0px`,
    threshold: 0,
  });

  sections.forEach(s => observer.observe(s));
})();

/* ──────────────────────────────────────────
   HERO: subtle parallax on bg shapes
────────────────────────────────────────── */
(function initParallax() {
  const shapes = document.querySelectorAll('.hero-bg-shapes .shape');
  if (!shapes.length) return;

  let ticking = false;

  window.addEventListener('mousemove', (e) => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const cx = (e.clientX / window.innerWidth  - 0.5) * 2;
      const cy = (e.clientY / window.innerHeight - 0.5) * 2;
      shapes.forEach((shape, i) => {
        const factor = (i + 1) * 8;
        shape.style.transform = `translate(${cx * factor}px, ${cy * factor}px)`;
      });
      ticking = false;
    });
  });
})();

/* ──────────────────────────────────────────
   CTA: register form modal placeholder
────────────────────────────────────────── */
(function initRegisterLinks() {
  const ctas = document.querySelectorAll('.pricing-card .btn:not(.btn-outline), .hero-actions .btn-primary');

  ctas.forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (btn.getAttribute('href') === '#' || btn.getAttribute('href') === '#pricing') return;
      e.preventDefault();
      // Placeholder: replace with real modal or redirect
      console.info('[lautandigital.id] Registration CTA clicked — wire up your form here.');
    });
  });
})();

/* ──────────────────────────────────────────
   INIT: trigger first-frame animations
────────────────────────────────────────── */
window.addEventListener('DOMContentLoaded', () => {
  // Trigger navbar scroll check on load (e.g., after refresh mid-page)
  window.dispatchEvent(new Event('scroll'));
});
