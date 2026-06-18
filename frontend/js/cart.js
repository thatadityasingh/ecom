const renderCart = (cart) => {
  const target = document.querySelector('#cartItems');
  const active = cart.products.filter((item) => !item.savedForLater);
  if (!active.length) {
    target.innerHTML = '<p class="muted">Your cart is empty.</p>';
    document.querySelector('#cartSummary').innerHTML = '';
    return;
  }
  target.innerHTML = active.map((item) => `
    <div class="card card-body" style="display:grid;grid-template-columns:90px 1fr auto;gap:14px;align-items:center">
      <img src="${item.product.thumbnail}" alt="${item.product.name}" style="width:90px;height:90px;object-fit:cover;border-radius:8px">
      <div><h3>${item.product.name}</h3><p>${money(item.product.discountPrice || item.product.price)}</p></div>
      <div class="stack">
        <input class="qty" data-id="${item.product._id}" type="number" min="1" value="${item.quantity}">
        <button class="btn ghost save" data-id="${item.product._id}">Save</button>
        <button class="btn danger remove" data-id="${item.product._id}">Remove</button>
      </div>
    </div>`).join('');
  const tax = Math.round(cart.totalPrice * 0.18);
  const shipping = cart.totalPrice > 4999 ? 0 : 99;
  document.querySelector('#cartSummary').innerHTML = `
    <div class="card card-body stack">
      <h2>Order Summary</h2>
      <p>Subtotal: <strong>${money(cart.totalPrice)}</strong></p>
      <p>Tax: <strong>${money(tax)}</strong></p>
      <p>Shipping: <strong>${money(shipping)}</strong></p>
      <h3>Total: ${money(cart.totalPrice + tax + shipping)}</h3>
      <a class="btn" href="/checkout.html">Checkout</a>
      <button class="btn ghost" id="clearCart">Clear Cart</button>
    </div>`;
};

const loadCart = async () => {
  if (!API.user) return location.assign('/login.html');
  const { cart } = await API.request('/cart');
  renderCart(cart);
};

document.addEventListener('DOMContentLoaded', async () => {
  if (!document.querySelector('#cartItems')) return;
  await loadCart().catch((error) => toast(error.message));
  document.body.addEventListener('change', async (event) => {
    if (!event.target.classList.contains('qty')) return;
    await API.request('/cart/update', { method: 'PUT', body: { productId: event.target.dataset.id, quantity: Number(event.target.value) } });
    loadCart();
  });
  document.body.addEventListener('click', async (event) => {
    if (event.target.classList.contains('remove')) {
      await API.request('/cart/remove', { method: 'DELETE', body: { productId: event.target.dataset.id } });
      loadCart();
    }
    if (event.target.classList.contains('save')) {
      await API.request('/cart/update', { method: 'PUT', body: { productId: event.target.dataset.id, savedForLater: true } });
      loadCart();
    }
    if (event.target.id === 'clearCart') {
      await API.request('/cart/clear', { method: 'DELETE' });
      loadCart();
    }
  });
});
