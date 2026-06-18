const state = { page: 1, loading: false, done: false };

const params = () => {
  const form = document.querySelector('#filters');
  if (!form) return '';
  const data = new FormData(form);
  data.set('page', state.page);
  data.set('limit', 9);
  return new URLSearchParams([...data.entries()].filter(([, value]) => value)).toString();
};

const loadProducts = async (append = false) => {
  if (state.loading || state.done) return;
  state.loading = true;
  const grid = document.querySelector('#productGrid');
  if (!append) grid.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>';
  try {
    const data = await API.request(`/products?${params()}`);
    state.done = state.page >= data.pages;
    grid.innerHTML = append ? grid.innerHTML + data.products.map(productCard).join('') : data.products.map(productCard).join('');
    document.querySelector('#loadMore').disabled = state.done;
    wireCartButtons();
  } catch (error) {
    grid.innerHTML = `<p class="muted">${error.message}</p>`;
  } finally {
    state.loading = false;
  }
};

const wireSuggestions = () => {
  const input = document.querySelector('[name="search"]');
  const box = document.querySelector('#suggestions');
  if (!input || !box) return;
  input.addEventListener('input', async () => {
    if (input.value.length < 2) {
      box.style.display = 'none';
      return;
    }
    const data = await API.request(`/products/suggestions?q=${encodeURIComponent(input.value)}`).catch(() => ({ suggestions: [] }));
    box.innerHTML = data.suggestions.map((item) => `<a href="/product-details.html?id=${item.slug}"><img src="${item.thumbnail}" alt=""> <span>${item.name}<br><small>${item.brand}</small></span></a>`).join('');
    box.style.display = data.suggestions.length ? 'block' : 'none';
  });
};

document.addEventListener('DOMContentLoaded', () => {
  if (!document.querySelector('#productGrid')) return;
  ['search', 'category', 'brand', 'sort'].forEach((key) => {
    const value = qs(key);
    const input = document.querySelector(`[name="${key}"]`);
    if (value && input) input.value = value;
  });
  document.querySelector('#filters').addEventListener('change', () => { state.page = 1; state.done = false; loadProducts(); });
  document.querySelector('#filters').addEventListener('submit', (event) => { event.preventDefault(); state.page = 1; state.done = false; loadProducts(); });
  document.querySelector('#loadMore').addEventListener('click', () => { state.page += 1; loadProducts(true); });
  wireSuggestions();
  loadProducts();
});
