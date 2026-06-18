document.addEventListener('DOMContentLoaded', async () => {
  const form = document.querySelector('#checkoutForm');
  if (!form) return;
  if (!API.user) return location.assign('/login.html');

  const summary = document.querySelector('#checkoutSummary');
  const drawSummary = async () => {
    const { cart } = await API.request('/cart');
    const tax = Math.round(cart.totalPrice * 0.18);
    const shipping = cart.totalPrice > 4999 ? 0 : 99;
    summary.innerHTML = `
      <h2>Review Order</h2>
      ${cart.products.filter((item) => !item.savedForLater).map((item) => `<p>${item.product.name} x ${item.quantity}</p>`).join('')}
      <p>Subtotal: ${money(cart.totalPrice)}</p>
      <p>Tax: ${money(tax)}</p>
      <p>Shipping: ${money(shipping)}</p>
      <h3>Total: ${money(cart.totalPrice + tax + shipping)}</h3>`;
  };
  await drawSummary().catch((error) => toast(error.message));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const shippingAddress = Object.fromEntries(['fullName', 'phone', 'email', 'address', 'city', 'state', 'country', 'pincode'].map((key) => [key, data.get(key)]));
    try {
      const { order } = await API.request('/orders', { method: 'POST', body: { shippingAddress, paymentMethod: data.get('paymentMethod') } });
      document.querySelector('#orderResult').innerHTML = `
        <div class="card card-body">
          <h2>Order placed</h2>
          <p>Order ID: ${order._id}</p>
          <p>Tracking: ${order.trackingNumber}</p>
          <p>Payment: ${order.paymentStatus}</p>
          <p>Estimated delivery: ${new Date(order.estimatedDeliveryDate).toLocaleDateString()}</p>
          <a class="btn" href="/dashboard.html">Track Order</a>
        </div>`;
      form.reset();
    } catch (error) {
      toast(error.message);
    }
  });
});
