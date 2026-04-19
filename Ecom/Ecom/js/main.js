(function () {
  const products = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
  const page = document.body.dataset.page;
  const RECENT_KEY = "northstar-recently-viewed";

  function formatPrice(value) {
    return `$${Number(value).toFixed(2)}`;
  }

  function getProductById(id) {
    return products.find((product) => product.id === Number(id));
  }

  function getCollections() {
    return [...new Set(products.map((product) => product.collection))];
  }

  function createSkeletons(count) {
    return Array.from({ length: count }, () => '<div class="skeleton-card"></div>').join("");
  }

  function createProductCard(product, index) {
    return `
      <article class="product-card" style="animation-delay:${index * 45}ms">
        <a href="product.html?id=${product.id}" aria-label="${product.title}">
          <div class="product-card-image">
            <img src="${product.image}" alt="${product.title}" loading="lazy" />
          </div>
          <div class="product-card-body">
            <p class="eyebrow">${product.collection}</p>
            <h3>${product.title}</h3>
            <div class="price-row">
              <span class="price">${formatPrice(product.price)}</span>
              <span class="compare-price">${formatPrice(product.compare_price)}</span>
            </div>
          </div>
        </a>
      </article>
    `;
  }

  function createEmptyState(title, message) {
    return `
      <div class="empty-state">
        <h3>${title}</h3>
        <p>${message}</p>
      </div>
    `;
  }

  function createGalleryImages(product) {
    return [
      product.image,
      `https://via.placeholder.com/600/E8DDD0/1F2520?text=${encodeURIComponent(`${product.title} View 2`)}`,
      `https://via.placeholder.com/600/D8E1DE/1F2520?text=${encodeURIComponent(`${product.title} View 3`)}`
    ];
  }

  function renderHomepage() {
    const productGrid = document.querySelector("[data-product-grid]");
    const collectionGrid = document.querySelector("[data-collection-grid]");

    if (!productGrid || !collectionGrid) {
      return;
    }

    productGrid.innerHTML = createSkeletons(8);
    collectionGrid.innerHTML = createSkeletons(4);

    const featured = products.slice(0, 8);
    const collections = getCollections().slice(0, 4);
    const collectionImages = {
      home: "https://via.placeholder.com/600/CBC0B2/FFFFFF?text=Home+Collection",
      kitchen: "https://via.placeholder.com/600/D8C4AD/FFFFFF?text=Kitchen+Collection",
      tech: "https://via.placeholder.com/600/BFCFD2/FFFFFF?text=Tech+Collection",
      travel: "https://via.placeholder.com/600/C2B6AA/FFFFFF?text=Travel+Collection",
      office: "https://via.placeholder.com/600/CFD1C7/FFFFFF?text=Office+Collection"
    };

    requestAnimationFrame(() => {
      collectionGrid.innerHTML = collections.map((collection) => `
        <a
          class="collection-card"
          href="collection.html?collection=${encodeURIComponent(collection)}"
          style="background:linear-gradient(180deg, transparent, rgba(15, 18, 16, 0.72)),url('${collectionImages[collection]}') center/cover"
        >
          <p class="eyebrow">${collection}</p>
          <h3>${collection.charAt(0).toUpperCase() + collection.slice(1)}</h3>
          <p>${products.filter((item) => item.collection === collection).length} pieces</p>
        </a>
      `).join("");

      productGrid.innerHTML = featured.map((product, index) => createProductCard(product, index)).join("");
    });
  }

  function renderCollectionPage() {
    const filterBar = document.querySelector("[data-filter-bar]");
    const productGrid = document.querySelector("[data-collection-products]");

    if (!filterBar || !productGrid) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    let activeCollection = params.get("collection") || "all";
    const collections = ["all", ...getCollections()];

    function drawFilters() {
      filterBar.innerHTML = collections.map((collection) => `
        <button class="filter-chip ${collection === activeCollection ? "is-active" : ""}" type="button" data-collection-filter="${collection}">
          ${collection === "all" ? "All" : collection.charAt(0).toUpperCase() + collection.slice(1)}
        </button>
      `).join("");
    }

    function drawProducts() {
      const filtered = activeCollection === "all"
        ? products
        : products.filter((product) => product.collection === activeCollection);

      productGrid.innerHTML = filtered.length
        ? filtered.map((product, index) => createProductCard(product, index)).join("")
        : createEmptyState("No products found", "Try another collection to explore more products.");
    }

    drawFilters();
    drawProducts();

    filterBar.addEventListener("click", (event) => {
      const button = event.target.closest("[data-collection-filter]");
      if (!button) {
        return;
      }

      activeCollection = button.dataset.collectionFilter;
      const nextUrl = activeCollection === "all"
        ? "collection.html"
        : `collection.html?collection=${encodeURIComponent(activeCollection)}`;
      window.history.replaceState({}, "", nextUrl);
      drawFilters();
      drawProducts();
    });
  }

  function readRecentlyViewed() {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (error) {
      return [];
    }
  }

  function writeRecentlyViewed(ids) {
    localStorage.setItem(RECENT_KEY, JSON.stringify(ids));
  }

  function trackRecentlyViewed(productId) {
    const next = [Number(productId), ...readRecentlyViewed().filter((id) => id !== Number(productId))].slice(0, 4);
    writeRecentlyViewed(next);
  }

  function renderProductPage() {
    const detailRoot = document.querySelector("[data-product-detail]");
    const recentRoot = document.querySelector("[data-recently-viewed]");

    if (!detailRoot || !recentRoot) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const product = getProductById(params.get("id"));

    if (!product) {
      detailRoot.innerHTML = createEmptyState("Product missing", "We couldn't find that item. Try browsing the collection page instead.");
      recentRoot.innerHTML = products.slice(0, 4).map((item, index) => createProductCard(item, index)).join("");
      return;
    }

    trackRecentlyViewed(product.id);

    const gallery = createGalleryImages(product);

    detailRoot.innerHTML = `
      <div class="product-gallery">
        <div class="product-gallery-main">
          <img src="${gallery[0]}" alt="${product.title}" data-main-image />
        </div>
        <div class="product-thumbs">
          ${gallery.map((image, index) => `
            <button class="thumb-button ${index === 0 ? "is-active" : ""}" type="button" data-thumb-image="${image}">
              <img src="${image}" alt="${product.title} view ${index + 1}" />
            </button>
          `).join("")}
        </div>
      </div>
      <div class="product-info">
        <div class="product-meta">
          <p class="eyebrow">${product.collection}</p>
          <h1>${product.title}</h1>
          <div class="price-row">
            <span class="price">${formatPrice(product.price)}</span>
            <span class="compare-price">${formatPrice(product.compare_price)}</span>
          </div>
          <p>${product.description}</p>
          <div>
            <p class="eyebrow">Quantity</p>
            <div class="quantity-selector">
              <button class="qty-button" type="button" data-qty-change="-1">-</button>
              <span class="qty-value" data-qty-value>1</span>
              <button class="qty-button" type="button" data-qty-change="1">+</button>
            </div>
          </div>
          <div class="product-actions">
            <button class="button button-primary" type="button" data-add-product="${product.id}">Add to Cart</button>
            <a class="button" href="collection.html?collection=${encodeURIComponent(product.collection)}">More in ${product.collection}</a>
          </div>
        </div>
      </div>
    `;

    let quantity = 1;
    const qtyValue = detailRoot.querySelector("[data-qty-value]");
    const mainImage = detailRoot.querySelector("[data-main-image]");

    detailRoot.addEventListener("click", (event) => {
      const qtyButton = event.target.closest("[data-qty-change]");
      const thumbButton = event.target.closest("[data-thumb-image]");
      const addButton = event.target.closest("[data-add-product]");

      if (qtyButton) {
        quantity = Math.max(1, quantity + Number(qtyButton.dataset.qtyChange));
        qtyValue.textContent = quantity;
      }

      if (thumbButton) {
        mainImage.src = thumbButton.dataset.thumbImage;
        detailRoot.querySelectorAll(".thumb-button").forEach((button) => button.classList.remove("is-active"));
        thumbButton.classList.add("is-active");
      }

      if (addButton) {
        window.CartStore.addToCart(Number(addButton.dataset.addProduct), quantity);
        openCart();
      }
    });

    const recentIds = readRecentlyViewed().filter((id) => id !== product.id).slice(0, 4);
    const recentProducts = recentIds.map((id) => getProductById(id)).filter(Boolean);
    const fallbackProducts = products.filter((item) => item.collection === product.collection && item.id !== product.id).slice(0, 4);
    const itemsToShow = recentProducts.length ? recentProducts : fallbackProducts;

    recentRoot.innerHTML = itemsToShow.length
      ? itemsToShow.map((item, index) => createProductCard(item, index)).join("")
      : createEmptyState("Nothing here yet", "Explore a few products and your recently viewed list will appear here.");
  }

  function buildCartItem(product, quantity) {
    return `
      <article class="cart-item">
        <a class="cart-item-image" href="product.html?id=${product.id}">
          <img src="${product.image}" alt="${product.title}" />
        </a>
        <div class="cart-item-meta">
          <h3>${product.title}</h3>
          <p>${formatPrice(product.price)}</p>
          <div class="cart-line">
            <div class="quantity-selector">
              <button class="qty-button" type="button" data-cart-qty="${product.id}" data-change="-1">-</button>
              <span class="qty-value">${quantity}</span>
              <button class="qty-button" type="button" data-cart-qty="${product.id}" data-change="1">+</button>
            </div>
            <button class="remove-button" type="button" data-remove-item="${product.id}">Remove</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderCart() {
    const itemsRoot = document.querySelector("[data-cart-items]");
    const totalRoot = document.querySelector("[data-cart-total]");
    const countRoots = document.querySelectorAll("[data-cart-count]");

    if (!itemsRoot || !totalRoot) {
      return;
    }

    const cart = window.CartStore.getCart();
    const detailedItems = cart.map((item) => ({ ...item, product: getProductById(item.id) })).filter((item) => item.product);
    const total = detailedItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

    countRoots.forEach((node) => {
      node.textContent = String(window.CartStore.getCartCount());
    });

    itemsRoot.innerHTML = detailedItems.length
      ? detailedItems.map((item) => buildCartItem(item.product, item.quantity)).join("")
      : createEmptyState("Your cart is empty", "Add something you love and it will show up here.");

    totalRoot.textContent = formatPrice(total);
  }

  function openCart() {
    const drawer = document.querySelector("[data-cart-drawer]");
    if (!drawer) {
      return;
    }
    closeMenu();
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
  }

  function closeCart() {
    const drawer = document.querySelector("[data-cart-drawer]");
    if (!drawer) {
      return;
    }
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
  }

  function openCheckout() {
    if (!window.CartStore.getCart().length) {
      renderCart();
      return;
    }

    const modal = document.querySelector("[data-checkout-modal]");
    if (!modal) {
      return;
    }

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeCheckout() {
    const modal = document.querySelector("[data-checkout-modal]");
    if (!modal) {
      return;
    }

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }

  function openMenu() {
    const menu = document.querySelector("[data-mobile-menu]");
    if (!menu) {
      return;
    }
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
  }

  function closeMenu() {
    const menu = document.querySelector("[data-mobile-menu]");
    if (!menu) {
      return;
    }
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
  }

  function setupGlobalUi() {
    renderCart();

    document.addEventListener("click", (event) => {
      if (event.target.closest("[data-menu-open]")) {
        openMenu();
      }

      if (event.target.closest("[data-menu-close]")) {
        closeMenu();
      }

      if (event.target.closest("[data-cart-open]")) {
        openCart();
      }

      if (event.target.closest("[data-cart-close]")) {
        closeCart();
      }

      if (event.target.closest("[data-checkout-open]")) {
        openCheckout();
      }

      if (event.target.closest("[data-checkout-close]")) {
        closeCheckout();
      }

      const qtyButton = event.target.closest("[data-cart-qty]");
      if (qtyButton) {
        const productId = Number(qtyButton.dataset.cartQty);
        const cartItem = window.CartStore.getCart().find((item) => item.id === productId);
        const currentQuantity = cartItem ? cartItem.quantity : 0;
        window.CartStore.updateQuantity(productId, currentQuantity + Number(qtyButton.dataset.change));
      }

      const removeButton = event.target.closest("[data-remove-item]");
      if (removeButton) {
        window.CartStore.removeFromCart(Number(removeButton.dataset.removeItem));
      }
    });

    const form = document.querySelector("[data-checkout-form]");
    if (form) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const message = form.querySelector("[data-form-message]");
        const formData = new FormData(form);
        const name = String(formData.get("name") || "").trim();
        const phone = String(formData.get("phone") || "").trim();
        const address = String(formData.get("address") || "").trim();

        if (name.length < 2) {
          message.textContent = "Please enter a valid name.";
          message.classList.remove("is-success");
          return;
        }

        if (!/^\d{10}$/.test(phone.replace(/\s+/g, ""))) {
          message.textContent = "Phone number should be 10 digits.";
          message.classList.remove("is-success");
          return;
        }

        if (address.length < 10) {
          message.textContent = "Please enter a fuller delivery address.";
          message.classList.remove("is-success");
          return;
        }

        window.CartStore.clearCart();
        form.reset();
        message.textContent = "Order placed successfully. We will contact you shortly for COD confirmation.";
        message.classList.add("is-success");

        window.setTimeout(() => {
          closeCheckout();
          message.textContent = "";
          message.classList.remove("is-success");
        }, 1800);
      });
    }

    window.addEventListener("cart:updated", renderCart);
  }

  setupGlobalUi();

  if (page === "home") {
    renderHomepage();
  }

  if (page === "collection") {
    renderCollectionPage();
  }

  if (page === "product") {
    renderProductPage();
  }
})();
