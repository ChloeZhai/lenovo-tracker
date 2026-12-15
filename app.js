const STORAGE_KEY = 'lenovoTrackerDemo_v1';

const DEFAULT_PRODUCTS = [
  { sku: 'TP-DEMO-001', name: 'ThinkPad Demo', stock: 10 },
  { sku: 'IP-DEMO-002', name: 'IdeaPad Demo', stock: 5 },
  { sku: 'TC-DEMO-003', name: 'ThinkCentre Demo', stock: 8 },
];

let products = [];
let orders = [];

const productListEl = document.getElementById('product-list');
const productSelectEl = document.getElementById('product-select');
const quantityEl = document.getElementById('quantity');
const orderFormEl = document.getElementById('order-form');
const placeOrderBtn = document.getElementById('place-order');
const errorEl = document.getElementById('error');
const orderListEl = document.getElementById('order-list');

function load() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      const data = JSON.parse(raw);
      products = Array.isArray(data.products) ? data.products : DEFAULT_PRODUCTS.map(p => ({ ...p }));
      orders = Array.isArray(data.orders) ? data.orders : [];
    } catch (err) {
      reset();
    }
  } else {
    reset();
  }
}

function reset() {
  products = DEFAULT_PRODUCTS.map(p => ({ sku: p.sku, name: p.name, stock: p.stock }));
  orders = [];
  save();
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ products, orders }));
}

function renderProducts() {
  productListEl.innerHTML = '';
  products.forEach((p) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div>
        <strong>${escapeHtml(p.name)}</strong>
        <span>SKU: ${escapeHtml(p.sku)} &bull; Available stock: <span class="stock">${p.stock}</span></span>
      </div>
    `;
    productListEl.appendChild(card);
  });
}

function renderSelect() {
  productSelectEl.innerHTML = '<option value="">Select a product</option>';
  products.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.sku;
    opt.textContent = `${p.name} (${p.stock} in stock)`;
    productSelectEl.appendChild(opt);
  });
}

function renderHistory() {
  orderListEl.innerHTML = '';
  if (orders.length === 0) {
    orderListEl.innerHTML = '<div class="empty">No orders yet.</div>';
    return;
  }
  [...orders].reverse().forEach((o) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div>
        <strong>${escapeHtml(o.productName)}</strong>
        <span>SKU: ${escapeHtml(o.productSku)} &bull; Quantity: ${o.quantity}</span>
        <div class="order-date">${new Date(o.date).toLocaleString()}</div>
      </div>
    `;
    orderListEl.appendChild(card);
  });
}

function render() {
  renderProducts();
  renderSelect();
  renderHistory();
}

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.classList.add('show');
}

function hideError() {
  errorEl.classList.remove('show');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function handleOrder(event) {
  event.preventDefault();
  hideError();

  const sku = productSelectEl.value;
  const qty = Number(quantityEl.value);

  if (!sku) {
    showError('Please select a product.');
    return;
  }

  if (!Number.isInteger(qty) || qty <= 0) {
    showError('Quantity must be a positive whole number.');
    return;
  }

  const product = products.find((p) => p.sku === sku);
  if (!product) {
    showError('Product not found.');
    return;
  }

  if (qty > product.stock) {
    showError(`Not enough stock. Only ${product.stock} unit(s) of ${product.name} available.`);
    return;
  }

  product.stock -= qty;
  orders.unshift({
    productSku: product.sku,
    productName: product.name,
    quantity: qty,
    date: new Date().toISOString(),
  });

  save();
  render();
  quantityEl.value = 1;
}

orderFormEl.addEventListener('submit', handleOrder);

load();
render();
