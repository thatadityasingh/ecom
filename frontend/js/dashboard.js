const requireUser = () => {
  if (!API.user) location.assign('/login.html');
};

const loadDashboard = async () => {
  const main = document.querySelector('#dashboardContent');
  if (!main) return;
  requireUser();
  const [profile, orders] = await Promise.all([
    API.request('/auth/profile'),
    API.request('/orders')
  ]);
  const active = orders.orders.filter((order) => !['Delivered', 'Cancelled', 'Returned'].includes(order.orderStatus));
  main.innerHTML = `
    <div class="metric-grid">
      <div class="card metric"><span class="muted">Total Orders</span><strong>${orders.orders.length}</strong></div>
      <div class="card metric"><span class="muted">Active Orders</span><strong>${active.length}</strong></div>
      <div class="card metric"><span class="muted">Wishlist</span><strong>${profile.user.wishlist?.length || 0}</strong></div>
    </div>
    <div class="card card-body">
      <h2>Profile Information</h2>
      <form id="profileForm" class="stack">
        <input name="name" value="${profile.user.name}" required>
        <input name="phone" value="${profile.user.phone}" required>
        <button class="btn">Save Profile</button>
      </form>
    </div>
    <div class="table-wrap">
      <table><thead><tr><th>Order</th><th>Total</th><th>Status</th><th>Tracking</th><th>Action</th></tr></thead>
      <tbody>${orders.orders.map((order) => `<tr><td>${order._id}</td><td>${money(order.totalAmount)}</td><td>${order.orderStatus}</td><td>${order.trackingNumber}</td><td>${['Pending', 'Confirmed'].includes(order.orderStatus) ? `<button class="btn danger cancel" data-id="${order._id}">Cancel</button>` : ''}</td></tr>`).join('')}</tbody></table>
    </div>`;

  document.querySelector('#profileForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const data = await API.request('/auth/profile', { method: 'PUT', body: { name: form.get('name'), phone: form.get('phone') } });
    API.setSession({ user: data.user });
    toast('Profile updated');
  });
};

document.addEventListener('DOMContentLoaded', () => {
  loadDashboard().catch((error) => toast(error.message));
  document.body.addEventListener('click', async (event) => {
    if (!event.target.classList.contains('cancel')) return;
    await API.request(`/orders/${event.target.dataset.id}/cancel`, { method: 'PUT' });
    toast('Order cancelled');
    loadDashboard();
  });
});
