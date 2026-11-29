/* ==========================================================================
   MotoCraft SLT — Admin Dashboard JavaScript (v2.0 — Auth Fix)
   Zero-cost architecture: Cloudflare Workers Free Plan + D1 Free Tier
   GitHub Contents API for images. NO paid services.
   ==========================================================================*/

/* --- Global State --- */
let adminToken = null;
let adminUsername = null;

/* --- API Base URL ---
   Read from <meta name="api-base"> tag in admin.html.
   The Cloudflare Worker API is cross-origin; all admin API calls
   must use this base URL since the dashboard is hosted on GitHub Pages.
*/
let apiBaseUrl = (function() {
  const metaBase = document.querySelector('meta[name="api-base"]');
  return metaBase ? metaBase.content : 'https://cloudflare-workers.painted-alder.workers.dev';
})();

/* --- DOM Elements (lazy references) --- */
function $(sel) { return document.querySelector(sel); }
function $$(sel) { return document.querySelectorAll(sel); }

/* --- API URL builder ---
   Prepends the base API URL (from meta tag or default) to a path.
*/
function apiUrl(path) {
  return apiBaseUrl + path;
}

/* --- Authentication System ---

   AUTH ARCHITECTURE (Bearer-token only, NO cookies):
   - Frontend: collects username/password → sends to /api/admin/login
   - Worker: verifies credentials against D1 admin_users table (bcrypt hash)
   - On success: generates crypt session token, stores hash in D1 sessions table
   - Client: stores token in sessionStorage only (not localStorage)
   - Subsequent requests: send Authorization: Bearer <token> header
   - Logout: server-side session revocation + client-side sessionStorage cleanup
   - Session expiry: enforced server-side (expires_at checked on every request)

   Why no HttpOnly cookies? Frontend (GitHub Pages) cannot reliably set/HttpOnly cookies
   due to cross-origin restrictions. Bearer-token via Authorization header is the
   coherent cross-origin architecture.
-- */

/** Attempt admin login with proper password verification */
async function attemptLogin() {
  const username = $('#username').value.trim();
  const password = $('#password').value.trim();
  const secret = $('#secret').value.trim();
  if (!username || !password) { showAlert('login', 'Please enter both username and password.', 'error'); return; }

  const payload = { username, password };
  if (secret) payload.secret = secret;

  const resp = await fetch(apiUrl('/api/admin/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await resp.json();

  if (!resp.ok) { showAlert('login', data.error || 'Login failed', 'error'); return; }

  // Clear bootstrap secret immediately after submission (do not persist in storage)
  $('#secret').value = '';

  // Store token and username in sessionStorage (not localStorage)
  adminToken = data.token;
  adminUsername = data.username;
  sessionStorage.setItem('moto_admin_token', adminToken);
  sessionStorage.setItem('moto_admin_user', adminUsername);

  // Success: hide login, show dashboard
  $('#loginModal').style.display = 'none';
  $('#dashboard').style.display = 'block';
  $('#sidebar').style.display = 'block';
  loadDashboardStats();
  loadProductsTable();
  showSection('overview');
}

/** Secure logout: server-side revocation + client-side cleanup */
async function logoutAdmin() {
  if (adminToken) {
    // Server-side: revoke session in D1
    try {
      await fetch(apiUrl('/api/admin/logout'), {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      }).catch(() => {}); // best-effort
    } finally {
      // Client-side: always clear sessionStorage
      sessionStorage.removeItem('moto_admin_token');
      sessionStorage.removeItem('moto_admin_user');
    }
  }
  adminToken = null;
  adminUsername = null;
  $('#dashboard').style.display = 'none';
  $('#loginModal').style.display = 'block';
  $('#sidebar').style.display = 'none';
  $('#products-table').innerHTML = '<tr><td colspan="8" class="text-center text-muted">Products loaded after login</td></tr>';
}

/** Check auth state on page load from sessionStorage */
async function checkAuthState() {
  const token = sessionStorage.getItem('moto_admin_token');
  const user = sessionStorage.getItem('moto_admin_user');
  if (token && user) {
    adminToken = token;
    adminUsername = user;
    $('#loginModal').style.display = 'none';
    $('#dashboard').style.display = 'block';
    $('#sidebar').style.display = 'block';
    loadDashboardStats();
    loadProductsTable();
    showSection('overview');
  } else {
    $('#loginModal').style.display = 'block';
    $('#dashboard').style.display = 'none';
    $('#sidebar').style.display = 'none';
  }
}

/* --- Show/Hide Sections --- */
function showSection(sectionId) {
  document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
  const section = $('#' + sectionId);
  if (section) section.style.display = 'block';
}

/* --- Dashboard Statistics --- */
async function loadDashboardStats() {
  try {
    const resp = await fetch(apiUrl('/api/admin/session'), {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    if (!resp.ok) throw new Error('Session invalid');
    const stats = await resp.json();
    document.getElementById('total-products').textContent = stats.total_products || 0;
    document.getElementById('total-accessories').textContent = stats.total_accessories || 0;
    document.getElementById('total-spare-parts').textContent = stats.total_spare_parts || 0;
    document.getElementById('total-models').textContent = stats.total_models || 0;
  } catch (e) {
    console.error('Dashboard stats error:', e);
  }
}

/* --- Product Table --- */
async function loadProductsTable() {
  const table = $('#products-table');
  if (!table) return;
  table.innerHTML = '<tr><td class="text-center text-muted">Loading products...</td></tr>';

  try {
    const resp = await fetch(apiUrl('/api/admin/products'), {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    if (!resp.ok) throw new Error('Failed to load products');
    const products = await resp.json();
    renderProductsTable(products || []);
  } catch (e) {
    table.innerHTML = `<tr><td colspan="8" class="text-danger">Error: ${e.message}</td></tr>`;
    console.error('Products table error:', e);
  }
}

function renderProductsTable(products) {
  const table = $('#products-table');
  if (!products || products.length === 0) {
    table.innerHTML = '<tr><td colspan="8" class="text-center text-muted">No products found</td></tr>';
    return;
  }

  let rows = '';
  products.forEach(p => {
    const priceDisplay = p.price_type === 'fixed' && p.price != null
      ? `BDT ${parseFloat(p.price).toLocaleString()} ${p.discount_price ? ` (was BDT ${parseFloat(p.discount_price).toLocaleString()})` : ''}`
      : 'Contact for Price';
    const statusBadge = p.status === 'active' ? '<span class="badge bg-success">Active</span>' : '<span class="badge bg-secondary">Archived</span>';
    rows += `
      <tr>
        <td>${escapeHtml(p.name)}</td>
        <td>${p.product_type}</td>
        <td>${p.category || '-'}</td>
        <td>${p.brand || '-'}</td>
        <td>${p.model_name || '-'}</td>
        <td>${priceDisplay}</td>
        <td>${statusBadge}</td>
        <td>
          <div class="btn-group btn-group-sm">
            <button class="btn btn-outline" onclick="editProduct(${p.id})">Edit</button>
            <button class="btn btn-outline" onclick="archiveProduct(${p.id}, '${p.status === 'active' ? 'archive' : 'restore'}')">${p.status === 'active' ? 'Archive' : 'Restore'}</button>
            <button class="btn btn-outline text-danger" onclick="deleteProduct(${p.id})">Delete</button>
          </div>
        </td>
      </tr>`;
  });
  table.innerHTML = rows;
}

/* --- Product Form --- */
function showAddProductForm() {
  $('#product-id').value = '';
  $('#product-name').value = '';
  $('#product-description').value = '';
  $('#product-image').value = '';
  toggleProductTypeFields();
  $('#product-form-title').textContent = 'Add Product';
  $('#product-form').style.display = 'block';
  $('#product-form').parentElement.parentElement.style.display = 'block';
  focusFirstFormElement();
}

function showEditProductForm(product) {
  $('#product-id').value = product.id;
  $('#product-name').value = product.name;
  $('#product-description').value = product.description || '';
  $('#product-price-type').value = product.price_type || 'contact';
  // Pre-fill price only for fixed mode
  if (product.price_type === 'fixed' && product.price != null) {
    $('#product-price').value = product.price;
  } else {
    $('#product-price').value = '';
  }
  toggleProductTypeFields(product);
  $('#product-form-title').textContent = 'Edit Product';
  $('#product-form').style.display = 'block';
  $('#product-form').parentElement.parentElement.style.display = 'block';
  focusFirstFormElement();
}

function closeProductForm() {
  $('#product-form').style.display = 'none';
  $('#product-form').parentElement.parentElement.style.display = 'none';
}

/* -------------------------
   Product Type Toggle Logic
   ------------------------- */
function toggleProductTypeFields(product) {
  const type = $('#product-type').value;
  const isAccessory = type === 'accessory';

  // Show/hide model field
  $('#product-model').disabled = isAccessory;
  if (isAccessory) {
    $('#product-model').innerHTML = '<option value="">Accessories have no model</option>';
  } else {
    $('#product-model').innerHTML = '<option value="">Select model</option>';
  }

  // Show/hide fixed price group
  const fixedGrp = $('#fixed-price-group');
  if (type === 'fixed') {
    fixedGrp.style.display = 'block';
    if (product && product.price != null) {
      $('#product-price').value = product.price;
    }
  } else {
    fixedGrp.style.display = 'none';
    $('#product-price').value = '';
  }
}

/* --- Image Upload (GitHub Contents API) --- */
async function uploadProductImage(file) {
  if (!adminToken) { showAlert('form', 'Not logged in', 'error'); return; }

  // Validate file type
  const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type)) { showAlert('form', 'Invalid file type. Use JPEG, PNG, or WebP.', 'error'); return; }

  // Validate file size (< 2 MB)
  const maxSize = 2 * 1024 * 1024;
  if (file.size > maxSize) { showAlert('form', 'File too large. Max 2 MB.', 'error'); return; }

  // Show progress/feedback
  showAlert('form', 'Uploading image...', 'success');

  // Generate safe filename: product-id-timestamp-originalext
  const productId = $('#product-id').value || Date.now();
  const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
  const safeName = `prod-${productId}-${Date.now()}${ext}`;
  const path = `assets/images/products/${safeName}`;

  const formData = new FormData();
  formData.append('path', path);
  formData.append('message', `Product image for product ID ${productId}`);
  formData.append('file', file);

  try {
    const resp = await fetch(apiUrl('/api/admin/upload'), {
      method: 'POST',
      body: formData
      // Crucial: Do NOT set Content-Type; let browser set it for FormData
    });

    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'Upload failed');

    // Image uploaded successfully
    showAlert('form', `Image uploaded: ${safeName}`, 'success');
    $('#product-image').value = ''; // reset file input

    // Store the URL in a hidden field for form submit
    const existingUrlInput = $('#product-image-url');
    if (existingUrlInput) existingUrlInput.value = `/${path}`;
    else {
      // create hidden input if not present
      const div = $('#product-form');
      const hidden = document.createElement('input');
      hidden.type = 'hidden';
      hidden.id = 'product-image-url';
      hidden.value = `/${path}`;
      div.insertBefore(hidden, div.firstChild);
    }
  } catch (err) {
    console.error('Image upload error:', err);
    showAlert('form', `Upload failed: ${err.message || 'unknown error'}`, 'error');
  }
}

/* --- Product Form Submit --- */
document.getElementById('productForm').addEventListener('submit', async function(e) {
  e.preventDefault();

  const id = $('#product-id').value;
  const name = $('#product-name').value.trim();
  const description = $('#product-description').value.trim();
  const priceType = $('#product-price-type').value;
  const price = priceType === 'fixed' ? ($('#product-price').value.trim() || null) : null;
  const status = $('#product-status').value;
  const category = $('#product-category').value.trim();
  const brand = $('#product-brand').value.trim();
  const model = $('#product-model').value.trim();
  const imageUrl = $('#product-image-url').value || null;

  if (!name) { showAlert('form', 'Product name is required', 'error'); $('#product-name').focus(); return; }
  if (!category) { showAlert('form', 'Category is required', 'error'); $('#product-category').focus(); return; }
  if (!brand) { showAlert('form', 'Brand is required', 'error'); $('#product-brand').focus(); return; }

  // Build payload
  const payload = { name, description, category, brand, price_type: priceType, status };
  if (priceType === 'fixed' && price) { payload.price = parseFloat(price); }
  if (model) payload.model_name = model;
  if (imageUrl) payload.image_url = imageUrl;

  const method = id ? 'PUT' : 'POST';
  const endpoint = id ? apiUrl(`/api/admin/products/${id}`) : apiUrl('/api/admin/products');
  const token = adminToken;

  showAlert('form', 'Saving product...', 'success');

  try {
    const resp = await fetch(endpoint, {
      method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'Save failed');

    showAlert('form', data.success || 'Product saved successfully', 'success');
    closeProductForm();
    loadProductsTable();
    loadDashboardStats();
  } catch (err) {
    console.error('Save product error:', err);
    showAlert('form', `Save failed: ${err.message || 'unknown error'}`, 'error');
  }
});

/* --- Product Actions --- */
async function archiveProduct(id, newStatus) {
  if (!confirm(`Archive product ID ${id}?`)) return;
  await toggleProductStatus(id, newStatus, 'archive');
}

async function restoreProduct(id) {
  if (!confirm(`Restore product ID ${id}?`)) return;
  await toggleProductStatus(id, 'active', 'restore');
}

async function toggleProductStatus(id, newStatus, action) {
  if (!adminToken) return;
  const resp = await fetch(apiUrl(`/api/admin/products/${id}/${action}`), {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const data = await resp.json();
  if (!resp.ok) { showAlert('table', data.error || 'Operation failed', 'error'); return; }
  loadProductsTable();
  loadDashboardStats();
  showAlert('table', data.success || `${action.charAt(0).toUpperCase() + action.slice(1)}d successfully`, 'success');
}

async function deleteProduct(id) {
  if (!confirm(`Permanently delete product ID ${id}?`)) return;
  if (!adminToken) return;
  const resp = await fetch(apiUrl(`/api/admin/products/${id}`), {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const data = await resp.json();
  if (!resp.ok) { showAlert('table', data.error || 'Delete failed', 'error'); return; }
  loadProductsTable();
  loadDashboardStats();
  showAlert('table', data.success || 'Product deleted successfully', 'success');
}

/* --- Product Editing --- */
function editProduct(id) {
  fetch(apiUrl(`/api/admin/products/${id}`), {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  }).then(r => r.json()).then(product => {
    showEditProductForm(product);
  }).catch(e => showAlert('table', 'Could not load product: ' + e.message, 'error'));
}

/* --- Category Filter UI --- */
function loadCategories() {
  const catSelect = $('#product-category');
  if (!catSelect) return;
  // Could fetch from /api/categories if needed
  const defaults = ['Accessories', 'Spare Parts', 'Lighting', 'Security', 'Covers', 'Tire Care', 'Cleaning & Care', 'Grips', 'Styling', 'Fuel Additives'];
  defaults.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c; opt.textContent = c;
    catSelect.appendChild(opt);
  });
}

/* --- Helpers --- */
function focusFirstFormElement() {
  const first = $('#product-name') || $('#username');
  if (first) first.focus();
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showAlert(area, message, type) {
  const cls = type === 'success' ? 'alert-success' : type === 'error' ? 'alert-error' : 'alert';
  const container = area === 'form' ? $('#product-form') : $('#products-table');
  container.querySelectorAll('.alert').forEach(a => a.remove());
  const el = document.createElement('div');
  el.className = cls; el.role = 'alert'; el.innerHTML = `<strong>${type.charAt(0).toUpperCase() + type.slice(1)}:</strong> ${message}`;
  container.insertBefore(el, container.firstChild);
  setTimeout(() => el.remove(), 5000);
}

/* --- Initialization on Page Load --- */
document.addEventListener('DOMContentLoaded', function() {
  loadCategories();

  // Show/hide bootstrap secret field based on first-time setup toggle
  const firstTimeCheckbox = $('#first-time');
  const secretField = $('#secret-field');
  if (firstTimeCheckbox && secretField) {
    firstTimeCheckbox.addEventListener('change', function() {
      if (this.checked) {
        secretField.style.display = 'block';
      } else {
        secretField.style.display = 'none';
        $('#secret').value = '';
      }
    });
  }

  // Check auth state (login required)
  checkAuthState();

  // Image preview setup
  const imageInput = $('#product-image');
  if (imageInput) {
    imageInput.addEventListener('change', function(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function(e) {
        const preview = $('#product-image-preview');
        if (!preview) {
          const div = document.createElement('div');
          div.innerHTML = `<img class="img-preview" src="${e.target.result}" alt="Product image preview">`;
          imageInput.parentNode.insertBefore(div, imageInput.nextSibling);
        } else {
          preview.src = e.target.result;
        }
      };
      reader.readAsDataURL(file);
    });
  }
});