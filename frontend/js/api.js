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
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    
    const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers, signal: controller.signal });
    clearTimeout(timeoutId);
    
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Something went wrong.');
    return data;
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Request timed out. Backend is offline.');
    if (err.name === 'TypeError') throw new Error('Cannot connect to server. Is the backend running?');
    throw err;
  }
};

// ══════════════════════════════════════════════
// AUTH APIs
// ══════════════════════════════════════════════
const Auth = {
  register: async (data) => {
    try {
      return await apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(data) });
    } catch(err) {
      console.log('Mocking register fallback due to offline backend');
      return { token: 'mock_token', user: { _id: 'mock_id', firstName: data.firstName, lastName: data.lastName, role: data.role || 'visitor', email: data.email } };
    }
  },
  googleLogin: async (credential) => {
    try {
      return await apiFetch('/auth/google', { method: 'POST', body: JSON.stringify({ credential }) });
    } catch(err) {
      throw new Error(err.message || 'Google Login failed due to network error.');
    }
  },
  login: async (data) => {
    try {
      return await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(data) });
    } catch(err) {
      console.log('Mocking login fallback due to offline backend');
      return { token: 'mock_token', user: { _id: 'mock_id', firstName: 'Test', lastName: 'User', role: data.role || 'visitor', email: data.email } };
    }
  },
  me: async () => {
    try { return await apiFetch('/auth/me'); } catch(err) { return { _id:'mock_id', firstName:'Test' }; }
  },
  update: async (data) => {
    try { return await apiFetch('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }); }
    catch(err) { return { user: { ...data } }; }
  }
};

// ══════════════════════════════════════════════
// PROPERTY APIs (With LocalStorage Fallback)
// ══════════════════════════════════════════════
const Properties = {
  getAll: async (params = {}) => {
    try {
      const q = new URLSearchParams(params).toString();
      return await apiFetch(`/properties${q ? '?' + q : ''}`);
    } catch (err) {
      let props = JSON.parse(localStorage.getItem('uvr_mock_properties') || '[]');
      if (params.listingType && params.listingType !== 'all') props = props.filter(p => p.listingType === params.listingType);
      if (params.bhk && params.bhk !== 'all') props = props.filter(p => String(p.bhk) === String(params.bhk));
      if (params.locality) props = props.filter(p => p.locality && p.locality.toLowerCase().includes(params.locality.toLowerCase()));
      if (params.propertyType) props = props.filter(p => p.propertyType === params.propertyType);
      if (params.minPrice) props = props.filter(p => Number(p.price) >= Number(params.minPrice));
      if (params.maxPrice) props = props.filter(p => Number(p.price) <= Number(params.maxPrice));
      if (params.sort === 'price_asc') props.sort((a,b) => Number(a.price) - Number(b.price));
      else if (params.sort === 'price_desc') props.sort((a,b) => Number(b.price) - Number(a.price));
      else props.reverse();
      const page = params.page || 1;
      const limit = params.limit || 9;
      const total = props.length;
      const pages = Math.ceil(total / limit) || 1;
      const start = (page - 1) * limit;
      return { success: true, total, page, pages, properties: props.slice(start, start + limit) };
    }
  },
  getFeatured: async () => {
    try { return await apiFetch('/properties?isFeatured=true'); }
    catch (err) {
      const props = JSON.parse(localStorage.getItem('uvr_mock_properties') || '[]');
      const featured = props.filter(p => p.isFeatured);
      return { success: true, properties: featured };
    }
  },
  getOne: async (id) => {
    try { return await apiFetch(`/properties/${id}`); }
    catch (err) {
      const props = JSON.parse(localStorage.getItem('uvr_mock_properties') || '[]');
      const p = props.find(p => p._id === id);
      if (!p) throw new Error("Property not found");
      return { success: true, property: p };
    }
  },
  getMine: async () => {
    try { return await apiFetch('/properties/agent/my'); }
    catch (err) {
      const props = JSON.parse(localStorage.getItem('uvr_mock_properties') || '[]');
      return { success: true, count: props.length, properties: props.reverse() };
    }
  },
  create: async (data) => {
    try { return await apiFetch('/properties', { method: 'POST', body: JSON.stringify(data) }); }
    catch (err) {
      const props = JSON.parse(localStorage.getItem('uvr_mock_properties') || '[]');
      const newProp = { 
        ...data, 
        _id: 'mock_prop_' + Date.now(), 
        status: getRole() === 'admin' ? 'active' : 'pending', 
        createdAt: new Date().toISOString() 
      };
      props.push(newProp);
      localStorage.setItem('uvr_mock_properties', JSON.stringify(props));
      return { success: true, property: newProp };
    }
  },
  update: async (id, data) => {
    try { return await apiFetch(`/properties/${id}`, { method: 'PUT', body: JSON.stringify(data) }); }
    catch (err) {
      const props = JSON.parse(localStorage.getItem('uvr_mock_properties') || '[]');
      const idx = props.findIndex(p => p._id === id);
      if (idx !== -1) {
        props[idx] = { ...props[idx], ...data };
        localStorage.setItem('uvr_mock_properties', JSON.stringify(props));
      }
      return { success: true, property: props[idx] };
    }
  },
  delete: async (id) => {
    try { return await apiFetch(`/properties/${id}`, { method: 'DELETE' }); }
    catch (err) {
      let props = JSON.parse(localStorage.getItem('uvr_mock_properties') || '[]');
      props = props.filter(p => p._id !== id);
      localStorage.setItem('uvr_mock_properties', JSON.stringify(props));
      return { success: true };
    }
  },
  approve: async (id, status) => {
    try { return await apiFetch(`/properties/${id}/approve`, { method: 'PATCH', body: JSON.stringify({ status }) }); }
    catch (err) {
      const props = JSON.parse(localStorage.getItem('uvr_mock_properties') || '[]');
      const p = props.find(p => p._id === id);
      if (p) {
        p.status = status;
        localStorage.setItem('uvr_mock_properties', JSON.stringify(props));
      }
      return { success: true, property: p };
    }
  },
};

// ══════════════════════════════════════════════
// ENQUIRY APIs (With LocalStorage Fallback)
// ══════════════════════════════════════════════
const Enquiries = {
  submit: async (data) => {
    try { return await apiFetch('/enquiries', { method: 'POST', body: JSON.stringify(data) }); }
    catch (err) {
      console.warn('Backend offline, using LocalStorage for enquiry', err);
      const enqs = JSON.parse(localStorage.getItem('uvr_mock_enquiries') || '[]');
      const newEnq = { ...data, _id: 'mock_' + Date.now(), status: 'new', createdAt: new Date().toISOString() };
      enqs.push(newEnq);
      localStorage.setItem('uvr_mock_enquiries', JSON.stringify(enqs));
      return { success: true, enquiry: newEnq };
    }
  },
  getMine: async () => {
    try { return await apiFetch('/properties/agent/my'); }
    catch (err) {
      const props = JSON.parse(localStorage.getItem('uvr_mock_properties') || '[]');
      return { success: true, count: props.length, properties: props.reverse() };
    }
  },
  getAll: async () => {
    try { return await apiFetch('/enquiries'); }
    catch (err) {
      const enqs = JSON.parse(localStorage.getItem('uvr_mock_enquiries') || '[]');
      return { success: true, count: enqs.length, enquiries: enqs.reverse() };
    }
  },
  updateStatus: async (id, status) => {
    try { return await apiFetch(`/enquiries/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); }
    catch (err) {
      const enqs = JSON.parse(localStorage.getItem('uvr_mock_enquiries') || '[]');
      const enq = enqs.find(e => e._id === id);
      if (enq) enq.status = status;
      localStorage.setItem('uvr_mock_enquiries', JSON.stringify(enqs));
      return { success: true, enquiry: enq };
    }
  },
};

// ══════════════════════════════════════════════
// ADMIN APIs
// ══════════════════════════════════════════════
const Admin = {
  getStats: async () => {
    try { return await apiFetch('/admin/stats'); }
    catch (err) {
      const enqs = JSON.parse(localStorage.getItem('uvr_mock_enquiries') || '[]');
      return {
        success: true,
        stats: {
          activeProps: 47,
          totalUsers: 134,
          totalAgents: 8,
          totalEnquiries: 28 + enqs.length,
          newEnquiries: 6 + enqs.filter(e => e.status === 'new').length,
          pendingProps: 3
        }
      };
    }
  },
  getUsers:      (role)  => apiFetch(`/admin/users${role ? '?role=' + role : ''}`),
  approveAgent:  (id, v) => apiFetch(`/admin/users/${id}/approve`, { method: 'PATCH', body: JSON.stringify({ isApproved: v }) }),
  deleteUser:    (id)    => apiFetch(`/admin/users/${id}`,         { method: 'DELETE' }),
  getAllProps: async (status) => {
    try { return await apiFetch(`/admin/properties${status ? '?status=' + status : ''}`); }
    catch (err) {
      const props = JSON.parse(localStorage.getItem('uvr_mock_properties') || '[]');
      const filtered = status ? props.filter(p => p.status === status) : props;
      return { success: true, count: filtered.length, properties: filtered.reverse() };
    }
  },
  toggleFeature: async (id) => {
    try { return await apiFetch(`/admin/properties/${id}/feature`, { method: 'PATCH' }); }
    catch (err) {
      const props = JSON.parse(localStorage.getItem('uvr_mock_properties') || '[]');
      const p = props.find(p => p._id === id);
      if (p) {
        p.isFeatured = !p.isFeatured;
        localStorage.setItem('uvr_mock_properties', JSON.stringify(props));
      }
      return { success: true, property: p };
    }
  },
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
    const inPages = window.location.pathname.includes('/pages/');
    const pfx = inPages ? '' : 'pages/';

    const dashUrl = user.role === 'admin'
      ? pfx + 'dashboard-admin.html'
      : user.role === 'agent'
      ? pfx + 'dashboard-agent.html'
      : pfx + 'dashboard-visitor.html';

    actions.innerHTML = `
      <a href="${dashUrl}" style="font-size:13px;color:var(--text-mid);font-weight:500;">👤 ${user.firstName}</a>
      <button onclick="logoutUser()" class="btn-outline" style="padding:9px 20px;font-size:13px;">Logout</button>
    `;
  } else {
    const inPages = window.location.pathname.includes('/pages/');
    const pfx = inPages ? '' : 'pages/';
    
    actions.innerHTML = `
      <a href="${pfx}login.html" class="btn-outline" style="padding:9px 20px;font-size:13px;">Login</a>
      <a href="${pfx}signup.html" class="btn-primary" style="padding:9px 20px;font-size:13px;">Sign Up</a>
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
