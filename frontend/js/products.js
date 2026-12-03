let draftItems = [];

function updateSummaryCounts(productCount) {
  const prodEl = document.getElementById("product-count");
  if (prodEl && typeof productCount === "number") {
    prodEl.textContent = String(productCount);
  }
  const draftEl = document.getElementById("draft-count");
  if (draftEl) {
    draftEl.textContent = String(draftItems.length);
  }
}

async function loadProducts() {
  const category = document.getElementById("category-select").value;
  const keyword = document.getElementById("keyword-input").value.trim();

  const params = new URLSearchParams();
  params.set("active_only", "true");
  if (category && category !== "全部") {
    params.set("category", category);
  }
  if (keyword) {
    params.set("keyword", keyword);
  }

  const grid = document.getElementById("product-grid");
  grid.innerHTML = '<p class="product-status">載入中…</p>';

  try {
    const res = await fetch(`${API_BASE}/api/products?${params.toString()}`);
    const products = await res.json();
    updateSummaryCounts(products.length);

    if (!products.length) {
      grid.innerHTML = '<p class="product-status">找不到符合條件的產品。</p>';
      return;
    }

    grid.innerHTML = products
      .map((p, idx) => {
        const imgPriority = idx === 0 ? 'fetchpriority="high"' : 'loading="lazy"';
        const safeName = p.name.replace(/'/g, "\\'");
        return `
        <article class="spec-row">
          <div class="spec-media">
            <img src="${p.image_url}" alt="${p.name}" width="400" height="300" ${imgPriority} />
          </div>
          <div class="spec-body">
            <div class="spec-meta">
              <span class="spec-id">${p.id}</span>
              <span class="spec-cat">${p.category}</span>
            </div>
            <h3>${p.name}</h3>
            <p class="spec-desc">${p.specs}</p>
          </div>
          <div class="spec-aside">
            <div class="price-text">NT$ ${p.price.toLocaleString()}</div>
            <div class="spec-actions">
              <button type="button" class="btn" onclick="addToDraft('${p.id}', '${safeName}', ${p.price})">加入暫存清單</button>
              <a class="link-action" href="/inquiry.html?product=${encodeURIComponent(p.id)}">立即詢價</a>
            </div>
          </div>
        </article>
      `;
      })
      .join("");
  } catch (err) {
    updateSummaryCounts(0);
    grid.innerHTML = `<p class="product-status product-status--error">載入產品失敗：${err.message}</p>`;
  }
}

function addToDraft(id, name, price) {
  draftItems.push({ id, name, price });
  renderDraftList();
}

function renderDraftList() {
  const ul = document.getElementById("draft-list");
  updateSummaryCounts();
  if (!draftItems.length) {
    ul.innerHTML = '<li class="muted">尚未加入任何產品</li>';
    return;
  }
  ul.innerHTML = draftItems
    .map(
      (item, idx) => `
      <li>
        <span class="draft-item-main">
          <span class="draft-item-idx">#${idx + 1} [${item.id}]</span>
          <span>${item.name}</span>
        </span>
        <span class="draft-item-price">NT$ ${item.price.toLocaleString()}</span>
      </li>
    `
    )
    .join("");
}

document.addEventListener("DOMContentLoaded", () => {
  renderUserPanel();
  loadProducts();

  document.getElementById("btn-search").addEventListener("click", loadProducts);
  document.getElementById("category-select").addEventListener("change", loadProducts);
  document.getElementById("keyword-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      loadProducts();
    }
  });
});
