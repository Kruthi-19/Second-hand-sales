/* ===== Mini frontend app using localStorage ===== */

const KEYS = {
  items: 'sh_items',
  user: 'sh_user',
  wishlist: 'sh_wishlist'
};
const KEYS_EXT = {
  cart: 'sh_cart',
  transactions: 'sh_transactions'
};

function getCart() {
  return JSON.parse(localStorage.getItem(KEYS_EXT.cart)) || [];
}

function saveCart(arr) {
  localStorage.setItem(KEYS_EXT.cart, JSON.stringify(arr));
}

const demoUser = { id: 1, name: 'Kruthi', email: 'kruthi@example.com', city: 'Bengaluru' };

function seedIfEmpty() {
  if (!localStorage.getItem(KEYS.user)) {
    localStorage.setItem(KEYS.user, JSON.stringify(demoUser));
  }
  if (!localStorage.getItem(KEYS.items)) {
    const demoItems = [
      {
        id: 101, title: 'HP Laptop i5, 8GB', price: 15000,
        category: 'Electronics', location: 'Bengaluru',
        description: 'Good condition, 256GB SSD, 8GB RAM',
        image: 'images/laptop.jpg',
        sellerId: 1, ecoPoints: 3
      },
      {
        id: 102, title: 'Engineering Maths Book', price: 300,
        category: 'Books', location: 'Chennai',
        description: 'No markings, like new',
        image: 'images/book.jpg',
        sellerId: 2, ecoPoints: 1
      },
      {
        id: 103, title: 'Study Table + Chair', price: 2500,
        category: 'Furniture', location: 'Mumbai',
        description: 'Solid wood table with chair',
        image: 'images/table.jpg',
        sellerId: 3, ecoPoints: 2
      }
    ];
    localStorage.setItem(KEYS.items, JSON.stringify(demoItems));
  }
  if (!localStorage.getItem(KEYS.wishlist)) {
    localStorage.setItem(KEYS.wishlist, JSON.stringify([]));
  }
  if (!localStorage.getItem(KEYS_EXT.cart)) {
    localStorage.setItem(KEYS_EXT.cart, JSON.stringify([]));
  }
}
seedIfEmpty();

function getUser() { return JSON.parse(localStorage.getItem(KEYS.user)); }
function getItems() { return JSON.parse(localStorage.getItem(KEYS.items)) || []; }
function saveItems(arr) { localStorage.setItem(KEYS.items, JSON.stringify(arr)); }
function getWishlist() { return JSON.parse(localStorage.getItem(KEYS.wishlist)) || []; }
function saveWishlist(arr) { localStorage.setItem(KEYS.wishlist, JSON.stringify(arr)); }

function toggleWishlist(id) {
  const wl = getWishlist();
  const idx = wl.indexOf(id);
  if (idx === -1) wl.push(id); else wl.splice(idx, 1);
  saveWishlist(wl);
  return wl.includes(id);
}

/* ===== Cart helpers ===== */
function addToCart(id) {
  const cart = getCart();
  if (!cart.includes(id)) {
    cart.push(id);
    saveCart(cart);
    return true;
  }
  return false;
}

function removeFromCart(id) {
  const cart = getCart();
  const idx = cart.indexOf(id);
  if (idx !== -1) {
    cart.splice(idx, 1);
    saveCart(cart);
    return true;
  }
  return false;
}

/* ===== Page routers ===== */
document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  if (page === 'home') initHome();
  if (page === 'item') initItem();
  if (page === 'add') initAdd();
  if (page === 'profile') initProfile();
  if (page === 'wishlist') initWishlist();
  if (page === 'cart') initCart();
  if (page === 'transactions') initTransactions();
});

/* ===== Home (index.html) ===== */
function initHome() {
  const grid = document.getElementById('itemsGrid');
  const search = document.getElementById('searchInput');
  const category = document.getElementById('filterCategory');
  const locationSel = document.getElementById('filterLocation');

  function render(list) {
    grid.innerHTML = '';
    if (!list.length) {
      grid.innerHTML = `<div class="col-12 text-center text-muted">No items found</div>`;
      return;
    }
    const wl = getWishlist();
    const cart = getCart();
    list.forEach(item => {
      const col = document.createElement('div');
      col.className = 'col-12 col-sm-6 col-md-4 col-lg-3';
      col.innerHTML = `
        <div class="card h-100 shadow-sm">
          <img src="${item.image || 'https://via.placeholder.com/400x300?text=Item'}" class="card-img-top" alt="${escapeHtml(item.title)}">
          <div class="card-body d-flex flex-column">
            <h6 class="card-title mb-1">${escapeHtml(item.title)}</h6>
            <div class="small text-muted mb-2">${item.category} • ${item.location}</div>
            <div class="fw-semibold mb-2">₹${Number(item.price).toLocaleString('en-IN')}</div>
            <span class="badge badge-eco align-self-start mb-2">🌱 Saved ${item.ecoPoints || 1}kg CO₂</span>
            <div class="mt-auto d-flex gap-2">
              <a class="btn btn-primary btn-sm" href="item.html?id=${item.id}">View</a>
              <button class="btn btn-outline-secondary btn-sm wishlist-btn" data-id="${item.id}">
                <i class="${wl.includes(item.id) ? 'fa-solid' : 'fa-regular'} fa-bookmark"></i>
              </button>
              <button class="btn btn-success btn-sm cart-btn" data-id="${item.id}">
                ${cart.includes(item.id) ? 'In Cart' : 'Add to Cart'}
              </button>
            </div>
          </div>
        </div>`;
      grid.appendChild(col);
    });

    grid.querySelectorAll('.wishlist-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        const on = toggleWishlist(id);
        const icon = btn.querySelector('i');
        icon.className = `${on ? 'fa-solid' : 'fa-regular'} fa-bookmark`;
      });
    });

    grid.querySelectorAll('.cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = Number(btn.dataset.id);
        if (getCart().includes(id)) {
          removeFromCart(id);
          btn.textContent = 'Add to Cart';
        } else {
          addToCart(id);
          btn.textContent = 'In Cart';
        }
      });
    });
  }

  function applyFilters() {
    const q = (search.value || '').toLowerCase();
    const cat = category.value;
    const loc = locationSel.value;
    let list = getItems();
    if (q) list = list.filter(i =>
      i.title.toLowerCase().includes(q) ||
      (i.description || '').toLowerCase().includes(q)
    );
    if (cat) list = list.filter(i => i.category === cat);
    if (loc) list = list.filter(i => i.location === loc);
    render(list);
  }

  [search, category, locationSel].forEach(el => el.addEventListener('input', applyFilters));
  render(getItems());
}

/* ===== Item page ===== */
function initItem() {
  const params = new URLSearchParams(location.search);
  const id = Number(params.get('id'));
  const item = getItems().find(i => i.id === id);
  const box = document.getElementById('itemContainer');

  if (!item) {
    box.innerHTML = `<div class="alert alert-warning">Item not found.</div>`;
    return;
  }

  const wl = getWishlist();
  const wished = wl.includes(item.id);
  const inCart = getCart().includes(item.id);

  box.innerHTML = `
    <div class="row g-4">
      <div class="col-md-6">
        <img class="w-100 rounded shadow-sm" style="max-height:420px; object-fit:cover"
             src="${item.image || 'https://via.placeholder.com/800x600?text=Item'}" alt="${escapeHtml(item.title)}">
      </div>
      <div class="col-md-6">
        <h3>${escapeHtml(item.title)}</h3>
        <div class="text-muted mb-2">${item.category} • ${item.location}</div>
        <div class="h4">₹${Number(item.price).toLocaleString('en-IN')}</div>
        <div class="my-2">
          <span class="badge badge-eco">🌱 Saved ${item.ecoPoints || 1}kg CO₂</span>
        </div>
        <p class="mt-3">${escapeHtml(item.description)}</p>
        <div class="d-flex gap-2">
          <a class="btn btn-primary" href="mailto:${getUser().email}?subject=Interested in ${encodeURIComponent(item.title)}">Contact Seller</a>
          <button id="wlBtn" class="btn btn-outline-secondary">
            <i class="${wished ? 'fa-solid' : 'fa-regular'} fa-bookmark"></i> ${wished ? 'Saved' : 'Save to Wishlist'}
          </button>
          <button id="cartBtn" class="btn btn-success">
            ${inCart ? 'In Cart' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('wlBtn').addEventListener('click', (e) => {
    const on = toggleWishlist(item.id);
    const icon = e.currentTarget.querySelector('i');
    icon.className = `${on ? 'fa-solid' : 'fa-regular'} fa-bookmark`;
    e.currentTarget.lastChild.textContent = on ? ' Saved' : ' Save to Wishlist';
  });

  document.getElementById('cartBtn').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    if (getCart().includes(item.id)) {
      removeFromCart(item.id);
      btn.textContent = 'Add to Cart';
    } else {
      addToCart(item.id);
      btn.textContent = 'In Cart';
    }
  });
}

/* ===== Add item page ===== */
function initAdd() {
  const form = document.getElementById('addForm');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);

    const file = fd.get('image');
    const imageData = await toBase64(file);

    const item = {
      id: Date.now(),
      title: (fd.get('title') || '').trim(),
      price: Number(fd.get('price')),
      category: fd.get('category'),
      location: fd.get('location'),
      description: (fd.get('description') || '').trim(),
      image: imageData || null,
      sellerId: getUser().id,
      ecoPoints: Math.max(1, Math.round(Number(fd.get('price')) / 500))
    };

    const list = getItems();
    list.unshift(item);
    saveItems(list);
    alert('Item posted!');
    location.href = 'index.html';
  });
}

function toBase64(file) {
  return new Promise((resolve) => {
    if (!file || !file.size) return resolve(null);
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

/* ===== Profile page ===== */
function initProfile() {
  const user = getUser();
  const all = getItems();
  const mine = all.filter(i => i.sellerId === user.id);
  const eco = mine.reduce((s, i) => s + (i.ecoPoints || 0), 0);
  const trusted = mine.length >= 3;

  const box = document.getElementById('profileBox');
  box.innerHTML = `
    <div class="card shadow-sm">
      <div class="card-body d-flex justify-content-between align-items-center">
        <div>
          <h4 class="mb-1">${escapeHtml(user.name)}</h4>
          <div class="text-muted">${escapeHtml(user.email)} • ${escapeHtml(user.city)}</div>
          <div class="mt-2">
            <span class="badge ${trusted ? 'badge-trusted' : 'text-bg-secondary'}">
              ${trusted ? 'Trusted Seller' : 'New Seller'}
            </span>
            <span class="badge badge-eco ms-2">🌱 Eco points: ${eco}</span>
          </div>
        </div>
        <a href="add-item.html" class="btn btn-primary">Sell an Item</a>
      </div>
    </div>
  `;

  const grid = document.getElementById('myItemsGrid');
  grid.innerHTML = '';
  if (!mine.length) {
    grid.innerHTML = `<div class="text-muted">No listings yet.</div>`;
    return;
  }
  mine.forEach(item => {
    const col = document.createElement('div');
    col.className = 'col-12 col-sm-6 col-lg-4';
    col.innerHTML = `
      <div class="card h-100 shadow-sm">
        <img src="${item.image || 'https://via.placeholder.com/400x300?text=Item'}" class="card-img-top" alt="${escapeHtml(item.title)}">
        <div class="card-body">
          <h6 class="card-title">${escapeHtml(item.title)}</h6>
          <div class="small text-muted mb-2">${item.category} • ${item.location}</div>
          <div class="fw-semibold">₹${Number(item.price).toLocaleString('en-IN')}</div>
        </div>
        <div class="card-footer bg-white">
          <a class="btn btn-sm btn-outline-primary" href="item.html?id=${item.id}">View</a>
        </div>
      </div>
    `;
    grid.appendChild(col);
  });
}

/* ===== Wishlist page ===== */
function initWishlist() {
  const grid = document.getElementById('wishlistGrid');
  const wl = getWishlist();
  const items = getItems().filter(i => wl.includes(i.id));

  grid.innerHTML = '';

  if (!items.length) {
    grid.innerHTML = `<p class="text-muted">No items in wishlist.</p>`;
    return;
  }

  items.forEach(item => {
    const col = document.createElement('div');
    col.className = 'col-md-4';
    col.innerHTML = `
      <div class="card h-100 shadow-sm">
        <img src="${item.image || 'https://via.placeholder.com/400x300?text=Item'}" 
             class="card-img-top" alt="${escapeHtml(item.title)}">
        <div class="card-body">
          <h6>${escapeHtml(item.title)}</h6>
          <p>₹${Number(item.price).toLocaleString('en-IN')}</p>
          <a href="item.html?id=${item.id}" class="btn btn-sm btn-primary">View</a>
        </div>
      </div>`;
    grid.appendChild(col);
  });
}

/* ===== Cart page ===== */
function initCart() {
  const grid = document.getElementById('cartGrid');
  const cart = getCart();
  const items = getItems().filter(i => cart.includes(i.id));

  grid.innerHTML = '';

  if (!items.length) { 
    grid.innerHTML = `<p class="text-muted">Cart is empty.</p>`; 
    return; 
  }

  items.forEach(item => {
    const col = document.createElement('div');
    col.className = 'col-md-4';
    col.innerHTML = `
      <div class="card shadow-sm">
        <img src="${item.image}" class="card-img-top">
        <div class="card-body">
          <h6>${item.title}</h6>
          <p>₹${item.price}</p>
        </div>
      </div>`;
    grid.appendChild(col);
  });

  document.getElementById('checkoutBtn').addEventListener('click', () => {
    const transactions = JSON.parse(localStorage.getItem(KEYS_EXT.transactions)) || [];
    items.forEach(it => {
      transactions.push({
        id: Date.now() + Math.random(),
        itemId: it.id,
        buyerId: getUser().id,
        sellerId: it.sellerId,
        date: new Date().toLocaleString()
      });
    });
    localStorage.setItem(KEYS_EXT.transactions, JSON.stringify(transactions));
    saveCart([]);
    alert("Checkout successful!");
    location.href = "transactions.html";
  });
}

/* ===== Transactions page ===== */
function initTransactions() {
  const grid = document.getElementById('txnGrid');
  const txns = JSON.parse(localStorage.getItem(KEYS_EXT.transactions)) || [];
  const items = getItems();

  if (!txns.length) {
    grid.innerHTML = `<p class="text-muted">No transactions yet.</p>`;
    return;
  }

  txns.forEach(tx => {
    const item = items.find(i => i.id === tx.itemId);
    const col = document.createElement('div');
    col.className = 'col-md-6';
    col.innerHTML = `
      <div class="card p-3 shadow-sm">
        <h6>${item ? item.title : 'Unknown Item'}</h6>
        <p>Buyer ID: ${tx.buyerId} | Seller ID: ${tx.sellerId}</p>
        <p><small>${tx.date}</small></p>
      </div>`;
    grid.appendChild(col);
  });
}

/* ===== tiny helper ===== */
function escapeHtml(s = '') {
  return s.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
