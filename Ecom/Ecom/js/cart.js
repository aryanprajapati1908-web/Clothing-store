(function () {
  const CART_KEY = "northstar-cart";

  function readCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (error) {
      return [];
    }
  }

  function writeCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    window.dispatchEvent(new CustomEvent("cart:updated", { detail: cart }));
  }

  function getCart() {
    return readCart();
  }

  function getCartCount() {
    return readCart().reduce((sum, item) => sum + item.quantity, 0);
  }

  function addToCart(productId, quantity) {
    const cart = readCart();
    const qty = Math.max(1, Number(quantity) || 1);
    const existing = cart.find((item) => item.id === productId);

    if (existing) {
      existing.quantity += qty;
    } else {
      cart.push({ id: productId, quantity: qty });
    }

    writeCart(cart);
  }

  function updateQuantity(productId, nextQuantity) {
    let cart = readCart();
    if (nextQuantity <= 0) {
      cart = cart.filter((item) => item.id !== productId);
    } else {
      cart = cart.map((item) => item.id === productId ? { ...item, quantity: nextQuantity } : item);
    }
    writeCart(cart);
  }

  function removeFromCart(productId) {
    writeCart(readCart().filter((item) => item.id !== productId));
  }

  function clearCart() {
    writeCart([]);
  }

  window.CartStore = { getCart, getCartCount, addToCart, updateQuantity, removeFromCart, clearCart };
})();
