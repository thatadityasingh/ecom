const nav = () => {
  const user = API.user;
  document.querySelector('#app-nav').innerHTML = `
    <div class="nav-inner">
      <a class="brand" href="/">ShopSphere</a>
      <div class="nav-links">
        <a href="/products.html">Products</a>
        <a href="/cart.html">Cart</a>
        <a href="/about.html">About</a>
        <a href="/contact.html">Contact</a>
        ${user ? `<a href="/dashboard.html">Dashboard</a>` : `<a href="/login.html">Login</a>`}
        ${user?.role === 'admin' ? `<a href="/admin.html">Admin</a>` : ''}
        <button class="icon-btn" id="themeToggle" title="Toggle dark mode">◐</button>
        ${user ? `<button class="btn ghost" id="logoutBtn">Logout</button>` : `<a class="btn" href="/register.html">Join</a>`}
      </div>
    </div>`;

  document.querySelector('#themeToggle')?.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('shopsphere_theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  });
  document.querySelector('#logoutBtn')?.addEventListener('click', async () => {
    await API.request('/auth/logout', { method: 'POST' }).catch(() => null);
    API.clearSession();
    location.href = '/';
  });
};

const footer = () => {
  document.querySelector('#app-footer').innerHTML = `
    <div class="footer">
      <div class="container footer-grid">
        <div>
          <h2>ShopSphere</h2>
          <p>Premium products, secure checkout, fast fulfillment, and account tools built for modern online shopping.</p>
        </div>
        <div><strong>Shop</strong><a href="/products.html">Products</a><a href="/cart.html">Cart</a><a href="/checkout.html">Checkout</a></div>
        <div><strong>Company</strong><a href="/about.html">About</a><a href="/contact.html">Contact</a><a href="/faq.html">FAQ</a></div>
        <div><strong>Legal</strong><a href="/privacy.html">Privacy</a><a href="/terms.html">Terms</a></div>
      </div>
    </div>`;
};

const productCard = (product) => `
  <article class="card product-card">
    <a href="/product-details.html?id=${product.slug || product._id}">
      <img src="${product.thumbnail}" alt="${product.name}" loading="lazy">
    </a>
    <div class="card-body">
      <p class="muted">${product.brand} · ${product.category}</p>
      <h3>${product.name}</h3>
      <span class="rating">★ ${product.rating || 0} (${product.numReviews || 0})</span>
      <div class="price"><strong>${money(product.discountPrice || product.price)}</strong>${product.discountPrice ? `<s>${money(product.price)}</s>` : ''}</div>
      <div class="product-actions">
        <button class="btn add-cart" data-id="${product._id}">Add</button>
        <a class="btn ghost" href="/product-details.html?id=${product.slug || product._id}">View</a>
      </div>
    </div>
  </article>`;

const wireCartButtons = () => {
  document.querySelectorAll('.add-cart').forEach((button) => {
    button.addEventListener('click', async () => {
      if (!API.user) return location.assign('/login.html');
      try {
        await API.request('/cart/add', { method: 'POST', body: { productId: button.dataset.id, quantity: 1 } });
        toast('Added to cart');
      } catch (error) {
        toast(error.message);
      }
    });
  });
};

const loadFeatured = async () => {
  const target = document.querySelector('#featuredProducts');
  if (!target) return;
  target.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>';
  try {
    const { products } = await API.request('/products?limit=6&sort=popular');
    target.innerHTML = products.map(productCard).join('');
    wireCartButtons();
  } catch (error) {
    target.innerHTML = `<p class="muted">${error.message}</p>`;
  }
};

if (localStorage.getItem('shopsphere_theme') === 'dark') document.documentElement.classList.add('dark');
document.addEventListener('DOMContentLoaded', () => {
  nav();
  footer();
  loadFeatured();
});
