/* Shared behaviour: nav, scroll reveal, tagline reveal, active link, year. */
(() => {
  const themeToggle = document.querySelector('#themeToggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const setTheme = (theme, persist = false) => {
    const isDark = theme === 'dark';
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    if (themeToggle) {
      const label = isDark ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن';
      themeToggle.setAttribute('aria-label', label);
      themeToggle.setAttribute('title', label);
      themeToggle.setAttribute('aria-pressed', String(isDark));
    }
    themeColor?.setAttribute('content', isDark ? '#000000' : '#f6f8fa');
    if (persist) {
      try { localStorage.setItem('mahmoud-portfolio-theme', isDark ? 'dark' : 'light'); } catch {}
    }
  };
  setTheme(document.documentElement.dataset.theme, false);
  themeToggle?.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true);
  });

  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const doc = document.documentElement;

  /* Nav and mobile panel */
  const toggle = document.querySelector('#navToggle');
  const panel = document.querySelector('#navPanel');
  const setMenu = (open, returnFocus = false) => {
    if (!toggle || !panel) return;
    panel.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    doc.style.overflow = open ? 'hidden' : '';
    panel.toggleAttribute('inert', !open);
    if (!open && returnFocus) toggle.focus();
  };
  if (panel) panel.setAttribute('inert', '');
  toggle?.addEventListener('click', () => setMenu(!panel.classList.contains('open')));
  panel?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel?.classList.contains('open')) setMenu(false, true);
  });
  window.matchMedia?.('(min-width: 961px)').addEventListener?.('change', (e) => { if (e.matches) setMenu(false); });

  /* Scroll reveal, once per element */
  const reveal = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        obs.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });
    reveal.forEach((el) => io.observe(el));
  } else {
    reveal.forEach((el) => el.classList.add('in'));
  }

  /* Tagline: words go from muted to full colour one at a time as they cross a trigger line */
  document.querySelectorAll('[data-words]').forEach((block) => {
    const hl = new Set((block.dataset.highlight || '').split('|').filter(Boolean));
    const words = block.textContent.trim().split(/\s+/);
    block.setAttribute('aria-label', words.join(' '));
    block.textContent = '';
    const spans = words.map((word, i) => {
      const s = document.createElement('span');
      s.className = 'w' + (hl.has(word.replace(/[،.؟]/g, '')) ? ' hl' : '');
      s.textContent = word;
      s.setAttribute('aria-hidden', 'true');
      block.append(s);
      if (i < words.length - 1) block.append(' ');
      return s;
    });
    if (reduce || !('IntersectionObserver' in window)) {
      spans.forEach((s) => s.classList.add('on'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) en.target.classList.add('on');
        else if (en.rootBounds && en.boundingClientRect.top > en.rootBounds.bottom) en.target.classList.remove('on');
      });
    }, { rootMargin: '0px 0px -38% 0px', threshold: 0 });
    spans.forEach((s) => io.observe(s));
  });

  /* Current section indicator in nav */
  const links = [...document.querySelectorAll('[data-section]')];
  if (links.length && 'IntersectionObserver' in window) {
    const map = new Map();
    links.forEach((a) => {
      const t = document.getElementById(a.dataset.section);
      if (t) map.set(t, a.dataset.section);
    });
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const id = map.get(en.target);
        links.forEach((a) => {
          if (a.dataset.section === id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    map.forEach((_, el) => spy.observe(el));
  }

  const y = document.querySelector('#year');
  if (y) y.textContent = new Date().getFullYear();
    /* App kit: count-up, toast and reusable motion controls */
    const kitCountFrames = new WeakMap();
    let kitToastNode = null;
    let kitToastTimer = 0;
    const kit = {
      countTo(target, value, options = {}) {
        const element = typeof target === 'string' ? document.querySelector(target) : target;
        const number = Number(value);
        if (!element || !Number.isFinite(number)) return;
        const config = options || {};
        const locale = config.locale || 'ar-EG';
        const digits = Number.isInteger(config.decimals) ? Math.max(0, Math.min(4, config.decimals)) : 0;
        const formatter = new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
        const prefix = String(config.prefix || '');
        const suffix = String(config.suffix || '');
        const duration = Number.isFinite(Number(config.duration)) ? Math.max(0, Number(config.duration)) : 850;
        const previous = kitCountFrames.get(element);
        if (previous) window.cancelAnimationFrame(previous);
        const startingValue = Number(config.from ?? element.dataset.countValue ?? 0);
        const paint = (current) => {
          element.textContent = prefix + formatter.format(current) + suffix;
          element.dataset.countValue = String(current);
        };
        if (reduce || duration === 0 || !Number.isFinite(startingValue)) {
          paint(number);
          return;
        }
        const startedAt = performance.now();
        const tick = (now) => {
          const progress = Math.min(1, (now - startedAt) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          paint(startingValue + (number - startingValue) * eased);
          if (progress < 1) kitCountFrames.set(element, window.requestAnimationFrame(tick));
          else {
            kitCountFrames.delete(element);
            paint(number);
          }
        };
        kitCountFrames.set(element, window.requestAnimationFrame(tick));
      },
      toast(message, options = {}) {
        if (!document.body) return null;
        const duration = Number.isFinite(Number(options.duration)) ? Math.max(0, Number(options.duration)) : 2600;
        if (!kitToastNode) {
          kitToastNode = document.createElement('div');
          kitToastNode.className = 'k-toast';
          kitToastNode.setAttribute('role', 'status');
          kitToastNode.setAttribute('aria-live', 'polite');
          kitToastNode.setAttribute('aria-atomic', 'true');
          document.body.append(kitToastNode);
        }
        window.clearTimeout(kitToastTimer);
        kitToastNode.textContent = String(message ?? '');
        kitToastNode.classList.add('show');
        if (duration) kitToastTimer = window.setTimeout(() => kitToastNode?.classList.remove('show'), duration);
        return kitToastNode;
      },
      enter(target, delay = 0) {
        const element = typeof target === 'string' ? document.querySelector(target) : target;
        if (!element) return null;
        element.classList.remove('k-out');
        element.style.setProperty('--d', Math.max(0, Number(delay) || 0) + 'ms');
        element.classList.add('k-in');
        return element;
      },
      leave(target, onFinish) {
        const element = typeof target === 'string' ? document.querySelector(target) : target;
        if (!element) return null;
        if (reduce) {
          onFinish?.(element);
          return element;
        }
        element.classList.remove('k-in');
        const finish = () => onFinish?.(element);
        element.addEventListener('animationend', finish, { once: true });
        element.classList.add('k-out');
        return element;
      },
      bar(target, value) {
        const element = typeof target === 'string' ? document.querySelector(target) : target;
        const number = Number(value);
        if (!element || !Number.isFinite(number)) return null;
        const normalized = Math.max(0, Math.min(1, number > 1 ? number / 100 : number));
        element.style.setProperty('--v', String(normalized));
        element.classList.add('k-bar');
        return element;
      }
    };
    window.kit = Object.freeze(kit);
})();
