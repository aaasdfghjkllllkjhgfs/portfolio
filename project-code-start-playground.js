const titleField = document.querySelector('#demoTitle');
const introField = document.querySelector('#demoIntro');
const colorField = document.querySelector('#demoColor');
const liveTitle = document.querySelector('#liveTitle');
const liveIntro = document.querySelector('#liveIntro');
const livePreview = document.querySelector('#livePreview');
const colorValue = document.querySelector('#colorValue');
const copyButton = document.querySelector('#copySnippet');
const copyStatus = document.querySelector('#copyStatus');
const snippetOutput = document.querySelector('#snippetOutput');

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function readableOn(hex) {
  const n = parseInt(hex.slice(1), 16);
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return L > 0.35 ? '#000000' : '#ffffff';
}

function updatePreview() {
  liveTitle.textContent = titleField.value.trim() || 'عنوان صفحتك';
  liveIntro.textContent = introField.value.trim() || 'اكتب نبذة قصيرة تظهر هنا.';
  livePreview.style.setProperty('--demo-accent', colorField.value);
  livePreview.style.setProperty('--demo-text', readableOn(colorField.value));
  colorValue.textContent = colorField.value.toUpperCase();
  snippetOutput.hidden = true;
}

[titleField, introField, colorField].forEach((field) => {
  field.addEventListener('input', updatePreview);
});

copyButton.addEventListener('click', async () => {
  const title = escapeHTML(titleField.value.trim() || 'عنوان صفحتك');
  const intro = escapeHTML(introField.value.trim() || 'اكتب نبذة قصيرة تظهر هنا.');
  const color = colorField.value;
  const snippet = `<section class="profile-card">\n  <span>صفحة شخصية</span>\n  <h1>${title}</h1>\n  <p>${intro}</p>\n  <a href="#contact">تواصل معي</a>\n</section>\n\n<style>\n.profile-card { font-family: sans-serif; padding: 2rem; border-radius: 1rem; background: #f8fcff; color: #122a40; }\n.profile-card span { color: ${color}; font-weight: 700; }\n.profile-card a { display: inline-block; margin-top: 1rem; padding: .6rem 1rem; border-radius: .5rem; background: ${color}; color: ${readableOn(color)}; text-decoration: none; }\n</style>`;

  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard API unavailable');
    await navigator.clipboard.writeText(snippet);
    copyStatus.textContent = 'اتنسخ الكود. الصقه في ملف HTML للتجربة.';
    snippetOutput.hidden = true;
  } catch {
    snippetOutput.value = snippet;
    snippetOutput.hidden = false;
    snippetOutput.focus();
    snippetOutput.select();
    copyStatus.textContent = 'المتصفح منع النسخ المباشر. الكود متحدد في المربع، انسخه يدويًا.';
  }
});
