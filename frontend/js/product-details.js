document.addEventListener('DOMContentLoaded', async () => {
  const target = document.querySelector('#productDetail');
  if (!target) return;
  target.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div>';
  try {
    const { product, related } = await API.request(`/products/${qs('id') || ''}`);
    target.innerHTML = `
      <div class="gallery"><img id="mainImage" src="${product.thumbnail}" alt="${product.name}"></div>
      <div>
        <p class="muted">${product.brand} · ${product.category}</p>
        <h1>${product.name}</h1>
        <p class="rating">★ ${product.rating || 0} (${product.numReviews || 0} reviews)</p>
        <div class="price"><strong>${money(product.discountPrice || product.price)}</strong>${product.discountPrice ? `<s>${money(product.price)}</s>` : ''}</div>
        <p>${product.description}</p>
        <div class="stack">
          <label>Quantity <input id="qty" type="number" min="1" max="${product.stock}" value="1"></label>
          <div class="hero-actions">
            <button class="btn add-cart" data-id="${product._id}">Add To Cart</button>
            <button class="btn secondary" id="buyNow">Buy Now</button>
            <button class="btn ghost" id="wishBtn">Wishlist</button>
          </div>
          <p class="muted">${product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</p>
        </div>
        <h3>Specifications</h3>
        <div class="specs">${Object.entries(product.specifications || {}).map(([k, v]) => `<div><strong>${k}</strong><br>${v}</div>`).join('')}</div>
        <h3>Features</h3>
        <ul>${(product.features || []).map((feature) => `<li>${feature}</li>`).join('')}</ul>
      </div>`;

    document.querySelector('#relatedProducts').innerHTML = related.map(productCard).join('');
    const reviewBox = document.querySelector('#reviews');
    const drawReviews = async () => {
      const data = await API.request(`/reviews/${product._id}`);
      reviewBox.innerHTML = `
        <div class="section-head"><h2>Reviews</h2></div>
        ${API.user ? `<form id="reviewForm" class="card card-body stack"><select name="rating"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select><textarea name="review" placeholder="Write your review" required></textarea><button class="btn">Submit Review</button></form>` : '<p class="muted">Login to leave a review.</p>'}
        <div class="stack">${data.reviews.map((review) => `<article class="card card-body"><strong>★ ${review.rating} · ${review.user?.name || 'Customer'}</strong><p>${review.review}</p></article>`).join('') || '<p class="muted">No reviews yet.</p>'}</div>`;
      document.querySelector('#reviewForm')?.addEventListener('submit', async (event) => {
        event.preventDefault();
        const form = new FormData(event.target);
        await API.request('/reviews', { method: 'POST', body: { productId: product._id, rating: Number(form.get('rating')), review: form.get('review') } });
        toast('Review submitted');
        drawReviews();
      });
    };
    drawReviews();
    document.querySelector('.add-cart').addEventListener('click', async () => {
      if (!API.user) return location.assign('/login.html');
      await API.request('/cart/add', { method: 'POST', body: { productId: product._id, quantity: Number(document.querySelector('#qty').value) } });
      toast('Added to cart');
    });
    document.querySelector('#buyNow').addEventListener('click', async () => {
      if (!API.user) return location.assign('/login.html');
      await API.request('/cart/add', { method: 'POST', body: { productId: product._id, quantity: Number(document.querySelector('#qty').value) } });
      location.href = '/checkout.html';
    });
    document.querySelector('#wishBtn').addEventListener('click', () => toast('Wishlist action is available from dashboard profile data.'));
    wireCartButtons();
  } catch (error) {
    target.innerHTML = `<p class="muted">${error.message}</p>`;
  }
});
