/* ==========================================================================
   MotoCraft SLT — Catalog API Client
   Used by the existing website (index.html, shop.html, spare-parts.html)
   to fetch product data from the Cloudflare Workers backend.
   Zero-cost: uses existing GitHub token as Worker secret, D1 Free Tier.
   ==========================================================================*/

/* --- Configuration ---
   The base API URL is injected by the HTML or can be detected.
   In production: https://<worker-subdomain>.workers.dev
   In development: http://127.0.0.1:8787 (if using Wrangler dev)
   For zero-cost: the Worker will be deployed to workers.dev subdomain.
   The URL should be set via a meta tag or script tag attribute.
-- */

/* --- Global Config (set by <script> or HTML meta) --- */
let apiBaseUrl = 'https://moto-construct-slt.freezing-dogwood.workers.dev'; // TODO: set via environment or meta tag
// If a <meta> tag exists, override:
const metaBase = document.querySelector('meta[name="api-base"]');
if (metaBase) apiBaseUrl = metaBase.content;

/* --- Helper: build API URL --- */
function apiUrl(path) {
  return `${apiBaseUrl}${path}`;
}

/* --- API Request Helper ---
   Adds Authorization header from GitHub token stored in Worker secret.
   The actual token is never in the frontend source; it's set as a Worker secret.
   The frontend never sees the token directly; requests go through the Worker
   which checks the secret internally. However, for public endpoints no auth is needed.
-- */
async function apiFetch(path, options = {}) {
  const url = apiUrl(path);
  const headers = { 'Content-Type': 'application/json' };

  // Public endpoints don't need auth; admin endpoints are called server-side only.
  // This client is for PUBLIC data (products, categories, models).
  // If admin calls are needed from browser, the token would be exposed —
  // therefore admin actions MUST go through a server-side proxy or Worker KV.
  // For now, this client is PUBLIC only.

  const init = {
    method: options.method || 'GET',
    headers,
    ...options
  };

  const resp = await fetch(url, init);
  if (!resp.ok) {
    const errData = await resp.text().catch(() => 'Unknown error');
    throw new Error(`API ${resp.status}: ${errData}`);
  }
  return resp.json();
}

/* --- Public Endpoints ---

   These are safe to call from the browser because they don't expose secrets.
   The Worker checks authentication internally; the frontend just calls the URLs.

   GET /api/health         → { status: "ok" }
   GET /api/products       → list of active products with filters
   GET /api/products/:slug → product detail
   GET /api/categories     → list of categories
   GET /api/models         → list of motorcycle models
-- */

/** Load all active products (with optional filters) */
async function loadProducts(filters = {}) {
  const params = new URLSearchParams();
  if (filters.product_type) params.append('product_type', filters.product_type);
  if (filters.category) params.append('category', filters.category);
  if (filters.brand) params.append('brand', filters.brand);
  if (filters.model_id) params.append('model_id', String(filters.model_id));
  if (filters.search) params.append('search', filters.search);

  const query = params.toString() ? `?${params}` : '';
  return await apiFetch(`/api/products${query}`);
}

/** Load a single product by slug */
async function getProductBySlug(slug) {
  return await apiFetch(`/api/products/${slug}`);
}

/** Load all categories */
async function loadCategories() {
  return await apiFetch('/api/categories');
}

/** Load all motorcycle models */
async function loadModels() {
  return await apiFetch('/api/models');
}

/* --- Renderers for the existing website ---

   These functions replace the previous hardcoded data from products.js.
   They fetch data from the API and render product cards, category filters, etc.

   Use case: replace the 12-accessory cards and 4-model chips with API-driven data.
-- */

// Render featured accessories on homepage (first 4 from API)
async function renderFeaturedAccessories(containerId = 'featuredAccessoriesGrid') {
  const container = $(`#${containerId}`);
  if (!container) return;

  try {
    const products = await loadProducts({ product_type: 'accessory' });
    if (!products || products.length === 0) {
      container.innerHTML = '<p class="muted">No accessories available</p>';
      return;
    }

    // Show first 4
    const featured = products.slice(0, 4);
    container.innerHTML = featured.map(renderAccessoryCard).join('');
  } catch (e) {
    console.error('Failed to render featured accessories:', e);
    container.innerHTML = '<p class="muted">Error loading accessories</p>';
  }
}

// Render a single product card (matching existing product-card CSS classes)
function renderAccessoryCard(product) {
  const name = escapeHtml(product.name);
  const category = escapeHtml(product.category || 'Accessories');
  const description = product.description || '';
  // Price: contact or fixed
  let priceHtml;
  if (product.price_type === 'fixed' && product.price != null) {
    priceHtml = `<span class="price">Contact for Price</span>`; // we always show "Contact for Price" per biz rules
  } else {
    priceHtml = `<span class="price">Contact for Price</span>`;
  }
  const availability = `<span class="availability">Confirm Authenticity & Availability</span>`;

  // WhatsApp inquiry URL (verified format)
  const waUrl = `https://wa.me/8801350590514?text=Hello%20MotoCraft%20SLT,%0A%0AI%20would%20like%20to%20inquire%20about%3A%0A%0AProduct%3A%20${encodeURIComponent(name)}%0ACategory%3A%20${encodeURIComponent(category)}%0A%0APlease%20let%20me%20know%20the%20current%20price%20and%20availability.%0A%0AThank%20you.`;

  return `
    <article class="product-card">
      <div class="product-media">
        <img src="assets/images/placeholder-accessory.svg" alt="Illustrative placeholder for ${name}" width="200" height="200" loading="lazy" decoding="async">
        <span class="media-label">Illustrative image</span>
      </div>
      <div class="product-body">
        <span class="badge">${category}</span>
        <h3>${name}</h3>
        <p class="product-desc">${escapeHtml(description)}</p>
        <div class="product-meta">
          ${priceHtml}
          ${availability}
        </div>
        <a class="btn btn-whatsapp btn-sm btn-block" href="${waUrl}" target="_blank" rel="noopener noreferrer" aria-label="Ask about ${name} on WhatsApp">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M20.5 11.6a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.5-4.5a8.4 8.4 0 1 1 15.5-4.4Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M8.4 8.1c.2-.4.5-.4.7-.4h.5c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.5l-.5.6c-.1.2-.2.3 0 .6.4.7 1.1 1.4 1.9 1.8.3.2.5.1.6 0l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.2.3.4 0 .5-.2 1.2-.6 1.5-.4.4-1 .6-1.6.5-1.3-.2-3-1.1-4.4-2.5-1.4-1.4-2.3-3.1-2.5-4.4-.1-.6.1-1.2.5-1.6Z" fill="currentColor"/>
          </svg>
          Ask on WhatsApp
        </a>
      </div>
    </article>`;
}

// Escape HTML (reused from admin.js)
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Render model chips on homepage (Hero/Honda)
async function renderHomeModelChips(containerId = 'homeModelChips') {
  const container = $(`#${containerId}`);
  if (!container) return;

  try {
    const models = await loadModels();
    if (!models || models.length === 0) {
      container.innerHTML = '<p class="muted">No models available</p>';
      return;
    }

    container.innerHTML = models.map(m => {
      const safeName = escapeHtml(m.model_name);
      return `<a class="chip" href="spare-parts.html?model=${encodeURIComponent(m.id)}">${safeName}</a>`;
    }).join('');
  } catch (e) {
    console.error('Failed to render model chips:', e);
    container.innerHTML = '<p class="muted">Error loading models</p>';
  }
}

/* --- Initialize on page load ---

   Each page (index.html, shop.html, spare-parts.html) should call
   the appropriate init function within DOMContentLoaded.

   Example for index.html:
   <script defer>
     // Set the API base URL (can be set via <meta name="api-base">)
     // apiBaseUrl = 'https://my-worker.workers.dev';
     renderFeaturedAccessories('featuredAccessoriesGrid');
     renderHomeModelChips('homeModelChips');
   </script>
   </body>