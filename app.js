/* Page behaviour: certificate filters, lightbox, image skeletons, inquiry form. */
(() => {
  const WA = '201555933301';

  /* Skeleton loaders: clear when the real image is ready */
  document.querySelectorAll('.thumb').forEach((thumb) => {
    const img = thumb.querySelector('img');
    const done = () => thumb.classList.add('loaded');
    if (img.complete && img.naturalWidth) done();
    else { img.addEventListener('load', done); img.addEventListener('error', done); }
  });

  /* Certificate filters */
  const filters = document.querySelectorAll('.filter');
  const certFiles = document.querySelector('#certFiles');
  filters.forEach((button) => {
    button.addEventListener('click', () => {
      const f = button.dataset.filter;
      filters.forEach((b) => {
        const on = b === button;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      let shown = 0;
      document.querySelectorAll('.cert').forEach((el) => { el.hidden = f !== 'all' && el.dataset.category !== f; if (!el.hidden) shown += 1; });
      const empty = document.querySelector('#certEmpty');
      if (empty) empty.hidden = shown > 0;
      let any = false;
      document.querySelectorAll('.file-links li').forEach((el) => {
        const show = f === 'all' || el.dataset.category === f;
        el.hidden = !show;
        any = any || show;
      });
      if (certFiles) certFiles.hidden = !any;
    });
  });

  /* Lightbox for certificate images */
  const box = document.querySelector('#lightbox');
  const boxImg = document.querySelector('#lightboxImg');
  const boxCap = document.querySelector('#lightboxCap');
  let opener = null;
  if (box && typeof box.showModal === 'function') {
    document.querySelectorAll('[data-lightbox]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        opener = a;
        boxImg.src = a.getAttribute('href');
        boxImg.alt = a.dataset.lightbox;
        boxCap.textContent = a.dataset.lightbox;
        box.showModal();
      });
    });
    document.querySelector('#lightboxClose').addEventListener('click', () => box.close());
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
    box.addEventListener('close', () => opener?.focus());
  } else {
    document.querySelectorAll('[data-lightbox]').forEach((a) => { a.target = '_blank'; a.rel = 'noopener noreferrer'; });
  }

  /* Inquiry form: inline validation, then open a prefilled WhatsApp message */
  const form = document.querySelector('#inquiryForm');
  if (!form) return;
  const status = document.querySelector('#formStatus');
  const service = form.elements.service;
  const brief = form.elements.brief;
  const setError = (field, id, msg) => {
    document.getElementById(id).textContent = msg;
    if (msg) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
  };
  const validate = () => {
    let first = null;
    const s = service.value;
    const b = brief.value.trim();
    setError(service, 'serviceError', s ? '' : 'اختار مجال الخدمة الأول.');
    setError(brief, 'briefError', b.length >= 10 ? '' : 'اكتب سطرين على الأقل، 10 حروف أو أكتر.');
    if (!s) first = service; else if (b.length < 10) first = brief;
    return first;
  };
  service.addEventListener('change', () => setError(service, 'serviceError', service.value ? '' : 'اختار مجال الخدمة الأول.'));
  brief.addEventListener('input', () => { if (brief.getAttribute('aria-invalid')) setError(brief, 'briefError', brief.value.trim().length >= 10 ? '' : 'اكتب سطرين على الأقل، 10 حروف أو أكتر.'); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    status.classList.remove('ok');
    const bad = validate();
    if (bad) { status.textContent = 'راجع الحقول المعلّمة وجرّب تاني.'; bad.focus(); return; }
    const text = `أهلًا محمود، محتاج مساعدة في: ${service.value}. التفاصيل: ${brief.value.trim()}`;
    const url = `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
    const w = window.open(url, '_blank', 'noopener,noreferrer');
    status.classList.add('ok');
    if (w) status.textContent = 'اتجهزت الرسالة في واتساب. راجعها قبل ما تبعتها.';
    else { status.innerHTML = ''; const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.className = 'text-link'; a.textContent = 'المتصفح منع النافذة. اضغط هنا لفتح واتساب.'; status.append(a); }
  });
})();
