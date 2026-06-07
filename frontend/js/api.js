// ══════════════════════════════════════════════
// api.js — Unicorn Vista Realty
// Central API connector for all backend calls
// ══════════════════════════════════════════════

const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
const API_BASE = isLocal && window.location.port !== '5000' ? 'http://localhost:5000/api' : '/api';

// ── Token helpers ──
const getToken  = () => localStorage.getItem('uvr_token');
const getUser   = () => JSON.parse(localStorage.getItem('uvr_user') || 'null');
const getRole   = () => localStorage.getItem('uvr_role');
const isLoggedIn = () => !!getToken();

const saveAuth = (token, user) => {
  localStorage.setItem('uvr_token', token);
  localStorage.setItem('uvr_user', JSON.stringify(user));
  localStorage.setItem('uvr_role', user.role);
};

const clearAuth = () => {
  localStorage.removeItem('uvr_token');
  localStorage.removeItem('uvr_user');
  localStorage.removeItem('uvr_role');
};

// ── Base fetch wrapper ──
const apiFetch = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Something went wrong.');
    return data;
  } catch (err) {
    // Network error (backend not running)
    if (err.name === 'TypeError') throw new Error('Cannot connect to server. Is the backend running?');
    throw err;
  }
};

// ══════════════════════════════════════════════
// AUTH APIs
// ══════════════════════════════════════════════
const Auth = {
  register: (data) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login:    (data) => apiFetch('/auth/login',    { method: 'POST', body: JSON.stringify(data) }),
  me:       ()     => apiFetch('/auth/me'),
  update:   (data) => apiFetch('/auth/profile',  { method: 'PUT',  body: JSON.stringify(data) }),
};

// ══════════════════════════════════════════════
// PROPERTY APIs
// ══════════════════════════════════════════════
const Properties = {
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return apiFetch(`/properties${q ? '?' + q : ''}`);
  },
  getFeatured: () => apiFetch('/properties/featured'),
  getOne:      (id) => apiFetch(`/properties/${id}`),
  getMine:     ()   => apiFetch('/properties/agent/my'),
  create:      (data) => apiFetch('/properties',     { method: 'POST',   body: JSON.stringify(data) }),
  update:      (id, data) => apiFetch(`/properties/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete:      (id) => apiFetch(`/properties/${id}`, { method: 'DELETE' }),
  approve:     (id, status) => apiFetch(`/properties/${id}/approve`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

// ══════════════════════════════════════════════
// ENQUIRY APIs
// ══════════════════════════════════════════════
const Enquiries = {
  submit: (data) => apiFetch('/enquiries',        { method: 'POST', body: JSON.stringify(data) }),
  getMine: ()    => apiFetch('/enquiries/my'),
  getAll:  ()    => apiFetch('/enquiries'),
  updateStatus: (id, status) => apiFetch(`/enquiries/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

// ══════════════════════════════════════════════
// ADMIN APIs
// ══════════════════════════════════════════════
const Admin = {
  getStats:      ()      => apiFetch('/admin/stats'),
  getUsers:      (role)  => apiFetch(`/admin/users${role ? '?role=' + role : ''}`),
  approveAgent:  (id, v) => apiFetch(`/admin/users/${id}/approve`, { method: 'PATCH', body: JSON.stringify({ isApproved: v }) }),
  deleteUser:    (id)    => apiFetch(`/admin/users/${id}`,         { method: 'DELETE' }),
  getAllProps:    (status)=> apiFetch(`/admin/properties${status ? '?status=' + status : ''}`),
  toggleFeature: (id)    => apiFetch(`/admin/properties/${id}/feature`, { method: 'PATCH' }),
};

// ══════════════════════════════════════════════
// UPLOAD API (images → Cloudinary)
// ══════════════════════════════════════════════
const Upload = {
  images: async (files) => {
    const formData = new FormData();
    files.forEach(f => formData.append('images', f));
    const token = getToken();
    const res = await fetch(`${API_BASE}/upload/images`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Upload failed.');
    return data; // { success, images: [{url, publicId}] }
  },
  deleteImage: (publicId) => apiFetch(`/upload/image/${encodeURIComponent(publicId)}`, { method: 'DELETE' }),
};

// ══════════════════════════════════════════════
// WISHLIST (localStorage for now)
// ══════════════════════════════════════════════
const Wishlist = {
  getKey: () => {
    const user = getUser();
    return user ? `uvr_wishlist_${user._id}` : 'uvr_wishlist_guest';
  },
  get: () => JSON.parse(localStorage.getItem(Wishlist.getKey()) || '[]'),
  add: (id) => {
    const list = Wishlist.get();
    if (!list.includes(id)) { list.push(id); localStorage.setItem(Wishlist.getKey(), JSON.stringify(list)); }
  },
  remove: (id) => {
    const list = Wishlist.get().filter(i => i !== id);
    localStorage.setItem(Wishlist.getKey(), JSON.stringify(list));
  },
  toggle: (id) => {
    const list = Wishlist.get();
    list.includes(id) ? Wishlist.remove(id) : Wishlist.add(id);
    return !list.includes(id);
  },
  has: (id) => Wishlist.get().includes(id),
};

// ══════════════════════════════════════════════
// UI HELPERS
// ══════════════════════════════════════════════

// Show toast notification
const showToast = (message, type = 'success') => {
  const existing = document.getElementById('uvr-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'uvr-toast';
  toast.style.cssText = `
    position:fixed; bottom:24px; left:50%; transform:translateX(-50%);
    background:${type === 'success' ? '#1E8449' : type === 'error' ? '#C62828' : '#5B2D8E'};
    color:#fff; padding:13px 24px; border-radius:8px;
    font-family:'DM Sans',sans-serif; font-size:14px; font-weight:500;
    box-shadow:0 8px 24px rgba(0,0,0,0.2); z-index:99999;
    animation:slideUp 0.3s ease;
  `;
  toast.textContent = message;

  const style = document.createElement('style');
  style.textContent = '@keyframes slideUp{from{transform:translateX(-50%) translateY(20px);opacity:0}to{transform:translateX(-50%) translateY(0);opacity:1}}';
  document.head.appendChild(style);
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
};

// Format price nicely
const formatPrice = (price, unit) => {
  if (unit === 'perMonth') return `₹${price.toLocaleString('en-IN')}/mo`;
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(1)} Cr`;
  if (price >= 100000)   return `₹${(price / 100000).toFixed(1)} Lakh`;
  return `₹${price.toLocaleString('en-IN')}`;
};

// Build property card HTML
const buildPropertyCard = (prop) => {
  const img    = prop.images?.[0]?.url || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=600&q=80';
  const price  = formatPrice(prop.price, prop.priceUnit);
  const isFav  = Wishlist.has(prop._id);
  const badge  = prop.listingType === 'rent' ? 'rent' : prop.listingType === 'sell' ? 'sell' : '';

  return `
    <div class="property-card" onclick="window.location.href='pages/property-detail.html?id=${prop._id}'" data-id="${prop._id}">
      <div class="prop-img-wrap">
        <img src="${img}" alt="${prop.title}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=600&q=80'"/>
        <span class="prop-badge ${badge}">${prop.listingType.charAt(0).toUpperCase() + prop.listingType.slice(1)}</span>
        <button class="prop-fav ${isFav ? 'active' : ''}" onclick="toggleWishlist(event,'${prop._id}',this)">${isFav ? '❤️' : '🤍'}</button>
      </div>
      <div class="prop-body">
        <div class="prop-price">${price} <span>${prop.priceUnit === 'perMonth' ? '/ month' : 'onwards'}</span></div>
        <div class="prop-name">${prop.title}</div>
        <div class="prop-location">📍 ${prop.locality}${prop.landmark ? ', ' + prop.landmark : ''}</div>
        <div class="prop-specs">
          ${prop.bhk ? `<div class="prop-spec">🛏 <strong>${prop.bhk}</strong> BHK</div>` : ''}
          ${prop.bathrooms ? `<div class="prop-spec">🚿 <strong>${prop.bathrooms}</strong> Bath</div>` : ''}
          ${prop.area ? `<div class="prop-spec">📐 <strong>${prop.area}</strong> sq.ft</div>` : ''}
        </div>
      </div>
    </div>`;
};

// Wishlist toggle (used in property cards)
const toggleWishlist = (e, id, btn) => {
  e.stopPropagation();
  const added = Wishlist.toggle(id);
  btn.textContent = added ? '❤️' : '🤍';
  btn.classList.toggle('active', added);
  showToast(added ? '❤️ Saved to wishlist!' : 'Removed from wishlist', added ? 'success' : 'info');
};

// Update navbar based on login state
const updateNavbar = () => {
  const user    = getUser();
  const actions = document.querySelector('.nav-actions');
  if (!actions) return;

  if (user) {
    const dashUrl = user.role === 'admin'
      ? 'pages/dashboard-admin.html'
      : user.role === 'agent'
      ? 'pages/dashboard-agent.html'
      : 'pages/dashboard-visitor.html';

    actions.innerHTML = `
      <a href="${dashUrl}" style="font-size:13px;color:var(--text-mid);font-weight:500;">👤 ${user.firstName}</a>
      <button onclick="logoutUser()" class="btn-outline" style="padding:9px 20px;font-size:13px;">Logout</button>
    `;
  } else {
    actions.innerHTML = `
      <a href="pages/login.html" class="btn-outline" style="padding:9px 20px;font-size:13px;">Login</a>
      <a href="pages/signup.html" class="btn-primary" style="padding:9px 20px;font-size:13px;">Sign Up</a>
    `;
  }
};

const logoutUser = () => {
  clearAuth();
  showToast('Logged out successfully.');
  setTimeout(() => window.location.href = '/', 1000);
};

// Redirect if not logged in
const requireLogin = (role = null) => {
  if (!isLoggedIn()) { window.location.href = 'login.html'; return false; }
  if (role && getRole() !== role) { window.location.href = 'login.html?role=' + role; return false; }
  return true;
};
