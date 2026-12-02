const STORAGE = 'mahmoud-sond-pos-v2';
const SALES_KEY = 'mahmoud-sond-sales-v2';
const search = document.querySelector('#productSearch');
const cards = Array.from(document.querySelectorAll('.product-card'));
const tabs = Array.from(document.querySelectorAll('.category-tab'));
const cartLines = document.querySelector('#cartLines');
const cartCount = document.querySelector('#cartCount');
const subtotalEl = document.querySelector('#subtotal');
const discountEl = document.querySelector('#discountValue');
const taxEl = document.querySelector('#taxValue');
const totalEl = document.querySelector('#total');
const checkoutNote = document.querySelector('#checkoutNote');
const checkoutButton = document.querySelector('#checkout');
const clearButton = document.querySelector('#clearCart');
const discountSelect = document.querySelector('#discountRate');
const customerInput = document.querySelector('#customerName');
const receiptDialog = document.querySelector('#receiptDialog');
const receiptContent = document.querySelector('#receiptContent');
const orderNumber = document.querySelector('#orderNumber');
const todayOrders = document.querySelector('#todayOrders');
const todayRevenue = document.querySelector('#todayRevenue');
const number = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 2 });
const money = (value) => number.format(value) + ' ج.م';
let category = 'all';
let cart = load(STORAGE, []);
let sales = load(SALES_KEY, []);
if (!Array.isArray(cart)) cart = [];
if (!Array.isArray(sales)) sales = [];

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { checkoutNote.textContent = 'مساحة التخزين ممتلئة؛ راجع العناصر قبل إتمام الطلب.'; return false; }
}
function renderCatalog() {
  const query = search.value.trim().toLocaleLowerCase('ar');
  let shown = 0;
  cards.forEach((card) => {
    const matches = (category === 'all' || card.dataset.category === category) &&
      (!query || card.dataset.name.toLocaleLowerCase('ar').includes(query));
    card.hidden = !matches;
    if (matches) shown += 1;
  });
  document.querySelector('#noProducts').hidden = shown > 0;
}
function totals() {
  const subtotal = cart.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const discountRate = Number(discountSelect.value) || 0;
  const discount = subtotal * discountRate / 100;
  const taxable = subtotal - discount;
  const tax = taxable * 0.14;
  return { subtotal, discount, tax, total: taxable + tax };
}
function drawCart() {
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const sum = totals();
  cartCount.textContent = number.format(count);
  subtotalEl.textContent = money(sum.subtotal);
  discountEl.textContent = sum.discount ? '− ' + money(sum.discount) : money(0);
  taxEl.textContent = money(sum.tax);
  totalEl.textContent = money(sum.total);
  clearButton.disabled = cart.length === 0;
  checkoutButton.disabled = cart.length === 0;
  if (!cart.length) {
    cartLines.innerHTML = '<div class="cart-empty"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 12h5l4 21h19l4-15H15M20 40a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM34 40a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/></svg><strong>السلة فاضية لسه</strong><span>اختار منتج من القائمة عشان تضيفه.</span></div>';
    save(STORAGE, cart);
    return;
  }
  cartLines.replaceChildren();
  cart.forEach((line) => {
    const item = document.createElement('article');
    item.className = 'cart-item';
    item.dataset.id = line.id;
    const head = document.createElement('div');
    head.className = 'cart-item-main';
    const copy = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = line.name;
    const unit = document.createElement('span');
    unit.textContent = money(line.price) + ' للواحد';
    copy.append(title, unit);
    const remove = document.createElement('button');
    remove.className = 'remove-item';
    remove.type = 'button';
    remove.dataset.action = 'remove';
    remove.setAttribute('aria-label', 'حذف ' + line.name);
    remove.textContent = '×';
    head.append(copy, remove);
    const controls = document.createElement('div');
    controls.className = 'item-controls';
    const qty = document.createElement('div');
    qty.className = 'quantity-controls';
    [[-1, 'تقليل كمية '], [1, 'زيادة كمية ']].forEach(([delta, label]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.action = delta < 0 ? 'decrease' : 'increase';
      button.setAttribute('aria-label', label + line.name);
      button.textContent = delta < 0 ? '−' : '+';
      qty.append(button);
      if (delta < 0) {
        const value = document.createElement('span');
        value.textContent = number.format(line.quantity);
        qty.append(value);
      }
    });
    const lineTotal = document.createElement('strong');
    lineTotal.textContent = money(line.price * line.quantity);
    controls.append(qty, lineTotal);
    item.append(head, controls);
    cartLines.append(item);
  });
  save(STORAGE, cart);
}
function dayKey(date) {
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
}
function renderSales() {
  const today = dayKey(new Date());
  const todays = sales.filter((sale) => sale.dateKey === today);
  todayOrders.textContent = number.format(todays.length);
  todayRevenue.textContent = money(todays.reduce((sum, sale) => sum + sale.total, 0));
}
function addProduct(button) {
  const id = button.dataset.id;
  const existing = cart.find((line) => line.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ id, name: button.dataset.name, price: Number(button.dataset.price), quantity: 1 });
  checkoutNote.textContent = 'اختار الكمية والخصم، وراجع الإجمالي قبل تسجيل البيع.';
  drawCart();
}
document.querySelector('#productGrid').addEventListener('click', (event) => {
  const button = event.target.closest('.add-product');
  if (button) addProduct(button);
});
cartLines.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const item = cart.find((line) => line.id === button.closest('.cart-item').dataset.id);
  if (!item) return;
  if (button.dataset.action === 'remove' || (button.dataset.action === 'decrease' && item.quantity === 1)) {
    cart = cart.filter((line) => line.id !== item.id);
  } else if (button.dataset.action === 'increase') item.quantity += 1;
  else item.quantity -= 1;
  drawCart();
});
search.addEventListener('input', renderCatalog);
tabs.forEach((button) => button.addEventListener('click', () => {
  category = button.dataset.category;
  tabs.forEach((tab) => {
    const active = tab === button;
    tab.classList.toggle('selected', active);
    tab.setAttribute('aria-pressed', String(active));
  });
  renderCatalog();
}));
discountSelect.addEventListener('change', drawCart);
clearButton.addEventListener('click', () => {
  cart = [];
  checkoutNote.textContent = 'اتفضّت السلة.';
  drawCart();
});
checkoutButton.addEventListener('click', () => {
  if (!cart.length) return;
  const sum = totals();
  const sale = {
    id: 'S-' + String(Date.now()).slice(-7),
    dateKey: dayKey(new Date()),
    time: new Intl.DateTimeFormat('ar-EG', { hour: '2-digit', minute: '2-digit' }).format(new Date()),
    customer: customerInput.value.trim() || 'عميل نقدي',
    items: cart.map((line) => ({ ...line })),
    subtotal: sum.subtotal,
    discount: sum.discount,
    tax: sum.tax,
    total: sum.total
  };
  sales.unshift(sale);
  sales = sales.slice(0, 100);
  save(SALES_KEY, sales);
  orderNumber.textContent = sale.id;
  receiptContent.replaceChildren();
  const customer = document.createElement('p');
  customer.textContent = sale.customer + ' · ' + sale.time;
  const list = document.createElement('ul');
  sale.items.forEach((line) => {
    const row = document.createElement('li');
    row.textContent = line.name + ' × ' + number.format(line.quantity) + ' — ' + money(line.price * line.quantity);
    list.append(row);
  });
  const totalsBox = document.createElement('div');
  totalsBox.className = 'receipt-totals';
  [['المجموع الفرعي', sale.subtotal], ['الخصم', -sale.discount], ['الضريبة ١٤٪', sale.tax], ['الإجمالي', sale.total]].forEach(([label, value]) => {
    const row = document.createElement('div');
    row.innerHTML = '<span>' + label + '</span><strong>' + (value < 0 ? '− ' : '') + money(Math.abs(value)) + '</strong>';
    totalsBox.append(row);
  });
  receiptContent.append(customer, list, totalsBox);
  receiptDialog.showModal();
  cart = [];
  customerInput.value = '';
  discountSelect.value = '0';
  checkoutNote.textContent = 'اتسجل البيع بنجاح.';
  drawCart();
  renderSales();
});
document.querySelector('#printReceipt').addEventListener('click', () => window.print());
renderCatalog();
drawCart();
renderSales();

