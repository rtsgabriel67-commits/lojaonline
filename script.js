let products = [
  {
    id: 1,
    name: "Camisa Aurora",
    category: "feminino",
    type: "camisa",
    color: "#fff6e7",
    bg: "#d9ece7",
    sizes: "PP ao GG",
    price: 189.9,
  },
  {
    id: 2,
    name: "Jaqueta Metro",
    category: "masculino",
    type: "jaqueta",
    color: "#164b42",
    bg: "#f0d6c9",
    sizes: "P ao XG",
    price: 349.9,
  },
  {
    id: 3,
    name: "Vestido Linha",
    category: "feminino",
    type: "vestido",
    color: "#e86f51",
    bg: "#f2e8d7",
    sizes: "PP ao G",
    price: 279.9,
  },
  {
    id: 4,
    name: "Calça Alfaiate",
    category: "unissex",
    type: "calca",
    color: "#245d8f",
    bg: "#e6e0d5",
    sizes: "36 ao 48",
    price: 239.9,
  },
  {
    id: 5,
    name: "Camisa Ponto",
    category: "masculino",
    type: "camisa",
    color: "#d5a11e",
    bg: "#dce9ee",
    sizes: "P ao GG",
    price: 169.9,
  },
  {
    id: 6,
    name: "Bolsa Recorte",
    category: "acessorios",
    type: "acessorio",
    color: "#171616",
    bg: "#eadfd6",
    sizes: "Único",
    price: 219.9,
  },
  {
    id: 7,
    name: "Vestido Prisma",
    category: "feminino",
    type: "vestido",
    color: "#0e7c66",
    bg: "#f5dfbd",
    sizes: "PP ao GG",
    price: 299.9,
  },
  {
    id: 8,
    name: "Calça Urbana",
    category: "unissex",
    type: "calca",
    color: "#6f6a63",
    bg: "#e4efe7",
    sizes: "34 ao 50",
    price: 259.9,
  },
  {
    id: 9,
    name: "Tênis Aura",
    category: "tenis",
    type: "tenis",
    color: "#f7f1e8",
    bg: "#d9ece7",
    sizes: "34 ao 43",
    price: 319.9,
  },
  {
    id: 10,
    name: "Tênis Rua",
    category: "tenis",
    type: "tenis",
    color: "#171616",
    bg: "#f5dfbd",
    sizes: "35 ao 44",
    price: 289.9,
  },
];

const productGrid = document.querySelector("#productGrid");
const searchInput = document.querySelector("#searchInput");
const filterButtons = document.querySelectorAll(".filter");
const cartToggle = document.querySelector("#cartToggle");
const cartClose = document.querySelector("#cartClose");
const cartDrawer = document.querySelector("#cartDrawer");
const overlay = document.querySelector("#overlay");
const cartItems = document.querySelector("#cartItems");
const cartCount = document.querySelector("#cartCount");
const cartTotal = document.querySelector("#cartTotal");
const checkoutForm = document.querySelector("#checkoutForm");
const checkoutButton = document.querySelector("#checkoutButton");
const productForm = document.querySelector("#productForm");
const productFormTitle = document.querySelector("#productFormTitle");
const saveProductButton = document.querySelector("#saveProductButton");
const cancelEditButton = document.querySelector("#cancelEditButton");
const photoPreview = document.querySelector("#photoPreview");
const adminRevenue = document.querySelector("#adminRevenue");
const adminOrders = document.querySelector("#adminOrders");
const adminProducts = document.querySelector("#adminProducts");
const adminCartItems = document.querySelector("#adminCartItems");
const adminOrderHint = document.querySelector("#adminOrderHint");
const ordersTable = document.querySelector("#ordersTable");
const inventoryList = document.querySelector("#inventoryList");

let activeFilter = "todos";
let cart = [];
let favorites = new Set();
let orders = [];

const savedProducts = JSON.parse(localStorage.getItem("atelierProducts") || "null");
const savedOrders = JSON.parse(localStorage.getItem("atelierOrders") || "null");

if (Array.isArray(savedProducts) && savedProducts.length) products = savedProducts;
if (Array.isArray(savedOrders)) orders = savedOrders;

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function saveStore() {
  localStorage.setItem("atelierProducts", JSON.stringify(products));
  localStorage.setItem("atelierOrders", JSON.stringify(orders));
}

function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function syncAdminAccess() {
  const adminOpen = window.location.hash === "#admin";
  document.body.classList.toggle("admin-open", adminOpen);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve("");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function renderPhotoPreview(src) {
  if (!photoPreview) return;

  photoPreview.innerHTML = src
    ? `<img src="${escapeHtml(src)}" alt="Prévia da foto do produto" />`
    : `<span>Sem foto cadastrada</span>`;
}

function renderProducts() {
  if (!productGrid || !searchInput) return;

  const query = searchInput.value.trim().toLowerCase();
  const filtered = products.filter((product) => {
    const matchesFilter = activeFilter === "todos" || product.category === activeFilter;
    const matchesQuery =
      product.name.toLowerCase().includes(query) ||
      product.type.includes(query) ||
      product.category.includes(query);
    return matchesFilter && matchesQuery;
  });

  productGrid.innerHTML = filtered
    .map(
      (product) => `
        <article class="product-card">
          <div class="product-image" style="--image-bg: ${product.bg}; --garment: ${product.color}">
            <button class="favorite-button ${favorites.has(product.id) ? "active" : ""}" type="button" data-favorite="${product.id}" aria-label="Favoritar ${product.name}">
              ♥
            </button>
            ${
              product.image
                ? `<img class="product-photo" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" />`
                : `<div class="garment ${product.type}" aria-hidden="true"></div>`
            }
          </div>
          <div class="product-info">
            <div class="product-meta">
              <span>${product.category}</span>
              <span>${product.sizes}</span>
            </div>
            <h3>${product.name}</h3>
            <div class="price-row">
              <span class="price">${currency.format(product.price)}</span>
              <button class="add-button" type="button" data-add="${product.id}">Adicionar</button>
            </div>
          </div>
        </article>
      `
    )
    .join("");

  if (!filtered.length) {
    productGrid.innerHTML = `<p class="empty-cart">Nenhuma peça encontrada com esses filtros.</p>`;
  }
}

function renderCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (cartCount) cartCount.textContent = totalItems;
  if (cartTotal) cartTotal.textContent = currency.format(totalPrice);
  if (checkoutButton) checkoutButton.disabled = cart.length === 0;

  if (!cart.length) {
    if (cartItems) {
      cartItems.innerHTML = `<p class="empty-cart">Sua sacola está vazia. Adicione uma peça da coleção para começar.</p>`;
    }
    renderAdmin();
    return;
  }

  if (cartItems) {
    cartItems.innerHTML = cart
      .map(
        (item) => `
          <div class="cart-item">
            <div>
              <strong>${item.name}</strong>
              <span>${currency.format(item.price)} · ${item.sizes}</span>
            </div>
            <div class="quantity-controls" aria-label="Quantidade de ${item.name}">
              <button type="button" data-decrease="${item.id}" aria-label="Diminuir">−</button>
              <strong>${item.quantity}</strong>
              <button type="button" data-increase="${item.id}" aria-label="Aumentar">+</button>
            </div>
          </div>
        `
      )
      .join("");
  }

  renderAdmin();
}

function renderAdmin() {
  if (!adminRevenue || !ordersTable || !inventoryList) return;

  const revenue = orders.reduce((sum, order) => sum + order.total, 0);
  const cartQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);

  adminRevenue.textContent = currency.format(revenue);
  adminOrders.textContent = orders.length;
  adminProducts.textContent = products.length;
  adminCartItems.textContent = cartQuantity;
  adminOrderHint.textContent = orders.length ? "Atualizado agora" : "Nenhum pedido ainda";

  ordersTable.innerHTML = orders.length
    ? orders
        .map(
          (order) => `
            <div class="admin-row">
              <div>
                <strong>#${order.id} · ${order.customer}</strong>
                <span>${order.items} ${order.items === 1 ? "item" : "itens"} · ${order.status}</span>
                <span>${order.street}, ${order.city} · CEP ${order.zip}</span>
              </div>
              <span class="order-total">${currency.format(order.total)}</span>
            </div>
          `
        )
        .join("")
    : `<p class="empty-cart">Finalize uma compra para criar o primeiro pedido.</p>`;

  inventoryList.innerHTML = products
    .map(
      (product) => `
        <article class="inventory-item">
          <div class="inventory-main">
            <div class="inventory-thumb">
              ${
                product.image
                  ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" />`
                  : `<div class="garment ${product.type}" aria-hidden="true"></div>`
              }
            </div>
            <div>
              <strong>${product.name}</strong>
              <span>${product.category} · ${product.sizes}</span>
            </div>
          </div>
          <div>
            <span class="stock-price">${currency.format(product.price)}</span>
            <div class="inventory-actions">
              <button class="small-admin-button" type="button" data-edit-product="${product.id}">Editar</button>
              <button class="small-admin-button danger" type="button" data-delete-product="${product.id}">Excluir</button>
            </div>
          </div>
        </article>
      `
    )
    .join("");
}

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  const existing = cart.find((item) => item.id === id);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  renderCart();
  openCart();
}

function updateQuantity(id, direction) {
  const item = cart.find((product) => product.id === id);
  if (!item) return;

  item.quantity += direction;
  cart = cart.filter((product) => product.quantity > 0);
  renderCart();
}

function checkoutCart(event) {
  event.preventDefault();
  if (!cart.length) return;

  const formData = new FormData(checkoutForm);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const items = cart.reduce((sum, item) => sum + item.quantity, 0);

  orders.unshift({
    id: String(1000 + orders.length + 1),
    customer: String(formData.get("customer")).trim(),
    street: String(formData.get("street")).trim(),
    zip: String(formData.get("zip")).trim(),
    city: String(formData.get("city")).trim(),
    items,
    total,
    status: "Aguardando separação",
  });

  cart = [];
  checkoutForm.reset();
  saveStore();
  renderCart();
  closeCart();
  showToast("Pedido recebido. Obrigado pela compra!");
}

async function addProduct(event) {
  event.preventDefault();

  const formData = new FormData(productForm);
  const id = Number(formData.get("id"));
  const current = id ? products.find((product) => product.id === id) : null;
  const selectedPhoto = productForm.elements.photoFile.files[0];
  const uploadedImage = await readFileAsDataUrl(selectedPhoto);
  const typedImage = String(formData.get("image")).trim();
  const palettes = [
    { color: "#0e7c66", bg: "#f5dfbd" },
    { color: "#e86f51", bg: "#d9ece7" },
    { color: "#245d8f", bg: "#eadfd6" },
    { color: "#d5a11e", bg: "#dce9ee" },
  ];
  const palette = palettes[(products.length + 1) % palettes.length];
  const nextProduct = {
    id: id || Date.now(),
    name: String(formData.get("name")).trim(),
    category: String(formData.get("category")),
    type: String(formData.get("type")),
    price: Number(formData.get("price")),
    sizes: String(formData.get("sizes")).trim(),
    image: uploadedImage || typedImage || current?.image || "",
    ...palette,
  };

  if (id) {
    products = products.map((product) =>
      product.id === id ? { ...current, ...nextProduct, color: current.color, bg: current.bg } : product
    );
    showToast("Produto atualizado no catálogo.");
  } else {
    products.push(nextProduct);
    showToast("Produto adicionado ao catálogo.");
  }

  resetProductForm();
  activeFilter = "todos";
  filterButtons.forEach((item) => item.classList.toggle("active", item.dataset.filter === "todos"));
  if (searchInput) searchInput.value = "";
  saveStore();
  renderProducts();
  renderAdmin();
  const collectionSection = document.querySelector("#colecao");
  if (collectionSection) collectionSection.scrollIntoView({ behavior: "smooth" });
}

function resetProductForm() {
  productForm.reset();
  productForm.elements.id.value = "";
  productForm.elements.image.value = "";
  productFormTitle.textContent = "Cadastrar produto";
  saveProductButton.textContent = "Adicionar ao catálogo";
  cancelEditButton.hidden = true;
  renderPhotoPreview("");
}

function startProductEdit(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;

  productForm.elements.id.value = product.id;
  productForm.elements.name.value = product.name;
  productForm.elements.category.value = product.category;
  productForm.elements.type.value = product.type;
  productForm.elements.price.value = product.price;
  productForm.elements.sizes.value = product.sizes;
  productForm.elements.image.value = product.image?.startsWith("data:") ? "" : product.image || "";
  renderPhotoPreview(product.image || "");
  productFormTitle.textContent = "Editar produto";
  saveProductButton.textContent = "Salvar alteração";
  cancelEditButton.hidden = false;
  productForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

function deleteProduct(id) {
  products = products.filter((product) => product.id !== id);
  cart = cart.filter((product) => product.id !== id);
  favorites.delete(id);
  saveStore();
  renderProducts();
  renderCart();
  renderAdmin();
  showToast("Produto removido da loja.");
}

function openCart() {
  if (!cartDrawer || !overlay) return;
  cartDrawer.classList.add("open");
  overlay.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  if (!cartDrawer || !overlay) return;
  cartDrawer.classList.remove("open");
  overlay.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    renderProducts();
  });
});

if (inventoryList) {
  inventoryList.addEventListener("click", (event) => {
    const editButton = event.target.closest("[data-edit-product]");
    const deleteButton = event.target.closest("[data-delete-product]");

    if (editButton) startProductEdit(Number(editButton.dataset.editProduct));
    if (deleteButton) deleteProduct(Number(deleteButton.dataset.deleteProduct));
  });
}

if (productGrid) {
  productGrid.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add]");
    const favoriteButton = event.target.closest("[data-favorite]");

    if (addButton) {
      addToCart(Number(addButton.dataset.add));
    }

    if (favoriteButton) {
      const id = Number(favoriteButton.dataset.favorite);
      favorites.has(id) ? favorites.delete(id) : favorites.add(id);
      renderProducts();
    }
  });
}

if (cartItems) {
  cartItems.addEventListener("click", (event) => {
    const increase = event.target.closest("[data-increase]");
    const decrease = event.target.closest("[data-decrease]");

    if (increase) updateQuantity(Number(increase.dataset.increase), 1);
    if (decrease) updateQuantity(Number(decrease.dataset.decrease), -1);
  });
}

if (searchInput) searchInput.addEventListener("input", renderProducts);
if (cartToggle) cartToggle.addEventListener("click", openCart);
if (cartClose) cartClose.addEventListener("click", closeCart);
if (overlay) overlay.addEventListener("click", closeCart);
if (checkoutForm) checkoutForm.addEventListener("submit", checkoutCart);
if (productForm) productForm.addEventListener("submit", addProduct);
if (cancelEditButton) cancelEditButton.addEventListener("click", resetProductForm);
if (productForm?.elements.photoFile) {
  productForm.elements.photoFile.addEventListener("change", async () => {
    const image = await readFileAsDataUrl(productForm.elements.photoFile.files[0]);
    renderPhotoPreview(image || productForm.elements.image.value);
  });
}
if (productForm?.elements.image) {
  productForm.elements.image.addEventListener("input", () => {
    if (!productForm.elements.photoFile.files.length) renderPhotoPreview(productForm.elements.image.value.trim());
  });
}
window.addEventListener("hashchange", syncAdminAccess);

syncAdminAccess();
renderProducts();
renderCart();
renderAdmin();
