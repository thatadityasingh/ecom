const ensureAdmin = () => {
  if (!API.user) location.assign('/login.html');
  if (API.user?.role !== 'admin') location.assign('/dashboard.html');
};

const loadAdmin = async () => {
  const root = document.querySelector('#adminContent');
  if (!root) return;
  ensureAdmin();
  const [dash, products, orders, users] = await Promise.all([
    API.request('/admin/dashboard'),
    API.request('/products?limit=50'),
    API.request('/orders'),
    API.request('/admin/users')
  ]);
  root.innerHTML = `
    <div class="metric-grid">
      <div class="card metric"><span class="muted">Users</span><strong>${dash.metrics.totalUsers}</strong></div>
      <div class="card metric"><span class="muted">Products</span><strong>${dash.metrics.totalProducts}</strong></div>
      <div class="card metric"><span class="muted">Orders</span><strong>${dash.metrics.totalOrders}</strong></div>
      <div class="card metric"><span class="muted">Revenue</span><strong>${money(dash.metrics.revenue)}</strong></div>
    </div>
    <div class="card card-body">
      <h2>Add Product</h2>
      <form id="productForm" class="grid">
        <input name="name" placeholder="Name" required>
        <input name="brand" placeholder="Brand" required>
        <input name="category" placeholder="Category" required>
        <input name="price" type="number" placeholder="Price" required>
        <input name="discountPrice" type="number" placeholder="Discount Price">
        <input name="stock" type="number" placeholder="Stock" required>
        <input name="thumbnail" placeholder="Image URL">
        <input name="sku" placeholder="SKU">
        <textarea name="description" placeholder="Description" required></textarea>
        <button class="btn">Create Product</button>
      </form>
    </div>
    <div class="table-wrap"><table><thead><tr><th>Product</th><th>Brand</th><th>Stock</th><th>Price</th><th></th></tr></thead><tbody>
      ${products.products.map((p) => `<tr><td>${p.name}</td><td>${p.brand}</td><td>${p.stock}</td><td>${money(p.discountPrice || p.price)}</td><td><button class="btn danger delete-product" data-id="${p._id}">Delete</button></td></tr>`).join('')}
    </tbody></table></div>
    <div class="table-wrap"><table><thead><tr><th>Order</th><th>User</th><th>Total</th><th>Status</th><th>Update</th></tr></thead><tbody>
      ${orders.orders.map((o) => `<tr><td>${o._id}</td><td>${o.user?.email || 'Unknown'}</td><td>${money(o.totalAmount)}</td><td>${o.orderStatus}</td><td><select class="status" data-id="${o._id}">${['Pending','Confirmed','Packed','Shipped','Out For Delivery','Delivered','Cancelled','Returned'].map((s) => `<option ${s === o.orderStatus ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('')}
    </tbody></table></div>
    <div class="table-wrap"><table><thead><tr><th>User</th><th>Email</th><th>Role</th><th>Blocked</th></tr></thead><tbody>
      ${users.users.map((u) => `<tr><td>${u.name}</td><td>${u.email}</td><td>${u.role}</td><td><input class="block-user" data-id="${u._id}" type="checkbox" ${u.isBlocked ? 'checked' : ''}></td></tr>`).join('')}
    </tbody></table></div>`;

  document.querySelector('#productForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const body = Object.fromEntries(form.entries());
    body.price = Number(body.price);
    body.discountPrice = body.discountPrice ? Number(body.discountPrice) : undefined;
    body.stock = Number(body.stock);
    body.features = ['Premium quality', 'Fast delivery'];
    body.tags = [body.category, body.brand];
    body.specifications = { brand: body.brand, category: body.category };
    await API.request('/products', { method: 'POST', body });
    toast('Product created');
    loadAdmin();
  });
};

document.addEventListener('DOMContentLoaded', () => {
  loadAdmin().catch((error) => toast(error.message));
  document.body.addEventListener('click', async (event) => {
    if (event.target.classList.contains('delete-product')) {
      await API.request(`/products/${event.target.dataset.id}`, { method: 'DELETE' });
      toast('Product archived');
      loadAdmin();
    }
  });
  document.body.addEventListener('change', async (event) => {
    if (event.target.classList.contains('status')) {
      await API.request('/orders/status', { method: 'PUT', body: { orderId: event.target.dataset.id, orderStatus: event.target.value } });
      toast('Order status updated');
    }
    if (event.target.classList.contains('block-user')) {
      await API.request(`/admin/users/${event.target.dataset.id}`, { method: 'PUT', body: { isBlocked: event.target.checked } });
      toast('User updated');
    }
  });
});
