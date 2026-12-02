/* Color Lab: WCAG contrast, auto fix, tonal palette. Runs fully in the browser. */
(() => {
  const $ = (s) => document.querySelector(s);
  const fgPick = $('#fgPick'), bgPick = $('#bgPick'), fgHex = $('#fgHex'), bgHex = $('#bgHex');
  const ratioEl = $('#ratio'), sample = $('#sample'), swatches = $('#swatches');
  const fixStatus = $('#fixStatus'), copyStatus = $('#copyStatus');
  let fg = '#49bef2', bg = '#181818';

  const normalize = (v) => {
    let h = v.trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map((c) => c + c).join('');
    return /^[0-9a-f]{6}$/i.test(h) ? '#' + h.toLowerCase() : null;
  };
  const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const toHex = (r, g, b) => '#' + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
  const lum = (hex) => {
    const [r, g, b] = rgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
  const toHsl = (hex) => {
    const [r, g, b] = rgb(hex).map((v) => v / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
    let h = 0, s = 0;
    if (d) {
      s = d / (1 - Math.abs(2 * l - 1));
      h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60; if (h < 0) h += 360;
    }
    return [h, s, l];
  };
  const fromHsl = (h, s, l) => {
    const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
    const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return toHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
  };
  const readable = (hex) => (lum(hex) > 0.35 ? '#000000' : '#ffffff');

  const setChecks = (r) => {
    const rules = { aa: 4.5, aal: 3, aaa: 7 };
    document.querySelectorAll('.check').forEach((li) => {
      const ok = r >= rules[li.dataset.rule];
      li.classList.toggle('pass', ok); li.classList.toggle('fail', !ok);
      li.querySelector('[data-badge]').textContent = ok ? 'ناجح' : 'راسب';
    });
  };

  const STEPS = [[50, 95], [100, 85], [200, 75], [300, 65], [400, 55], [500, 45], [600, 35], [700, 25], [800, 15]];
  let tones = [];
  const renderPalette = () => {
    const [h, s] = toHsl(fg);
    swatches.textContent = '';
    tones = [];
    STEPS.forEach(([name, L]) => {
      const hex = fromHsl(h, s, L / 100);
      tones.push([name, hex]);
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'swatch'; b.textContent = hex;
      b.style.background = hex; b.style.color = readable(hex);
      b.setAttribute('aria-label', 'انسخ اللون ' + hex.toUpperCase());
      b.addEventListener('click', () => copy(hex));
      li.append(b); swatches.append(li);
    });
  };

  const render = () => {
    const r = ratio(fg, bg);
    ratioEl.textContent = (Math.floor(r * 10) / 10).toFixed(1) + ':1';
    setChecks(r);
    sample.style.setProperty('--sample-fg', fg);
    sample.style.setProperty('--sample-bg', bg);
    renderPalette();
  };

  const copy = async (hex, custom) => {
    const label = custom || hex.toUpperCase();
    try { await navigator.clipboard.writeText(label); copyStatus.textContent = custom ? 'اتنسخت ' + tones.length + ' درجات كمتغيرات CSS.' : 'اتنسخ ' + label; copyStatus.classList.add('ok'); }
    catch { copyStatus.classList.remove('ok'); copyStatus.textContent = custom ? 'المتصفح منع النسخ المباشر. جرّب تاني بعد السماح بالنسخ.' : 'المتصفح منع النسخ المباشر. الكود هو ' + label; }
  };

  document.querySelector('#copyCss').addEventListener('click', () => {
    copy('', ':root {\n' + tones.map(([n, h]) => `  --tone-${n}: ${h};`).join('\n') + '\n}');
  });

  const bind = (hexInput, pick, errId, set) => {
    const err = document.getElementById(errId);
    const apply = (v) => {
      const n = normalize(v);
      if (!n) { err.textContent = 'اكتب كود hex صحيح، مثل #079FE3.'; hexInput.setAttribute('aria-invalid', 'true'); return; }
      err.textContent = ''; hexInput.removeAttribute('aria-invalid');
      set(n); pick.value = n; hexInput.value = n.toUpperCase(); render();
    };
    hexInput.addEventListener('input', () => { if (normalize(hexInput.value)) apply(hexInput.value); });
    hexInput.addEventListener('change', () => apply(hexInput.value));
    pick.addEventListener('input', () => apply(pick.value));
  };
  bind(fgHex, fgPick, 'fgError', (v) => { fg = v; });
  bind(bgHex, bgPick, 'bgError', (v) => { bg = v; });

  const sync = () => { fgPick.value = fg; bgPick.value = bg; fgHex.value = fg.toUpperCase(); bgHex.value = bg.toUpperCase(); render(); };
  $('#swap').addEventListener('click', () => { [fg, bg] = [bg, fg]; fixStatus.classList.remove('ok'); fixStatus.textContent = 'اتبدلت الألوان.'; sync(); });
  $('#fix').addEventListener('click', () => {
    fixStatus.classList.remove('ok');
    if (ratio(fg, bg) >= 4.5) { fixStatus.classList.add('ok'); fixStatus.textContent = 'التباين كويس بالفعل، مفيش تعديل مطلوب.'; return; }
    const [h, s, l0] = toHsl(fg);
    const search = (dir) => {
      let l = l0;
      for (let i = 0; i < 100; i += 1) {
        l += dir * 0.01;
        if (l < 0 || l > 1) return null;
        const c = fromHsl(h, s, l);
        if (ratio(c, bg) >= 4.5) return { c, steps: i };
      }
      return null;
    };
    const up = search(1), down = search(-1);
    const best = up && down ? (up.steps <= down.steps ? up : down) : up || down;
    if (best) { fg = best.c; fixStatus.classList.add('ok'); fixStatus.textContent = 'عدّلت لون النص لـ ' + best.c.toUpperCase() + ' عشان يوصل لتباين AA.'; }
    else fixStatus.textContent = 'مقدرتش أوصل لتباين AA بتعديل لون النص بس. جرّب خلفية مختلفة.';
    sync();
  });
  $('#labForm').addEventListener('submit', (e) => e.preventDefault());
  sync();
})();
