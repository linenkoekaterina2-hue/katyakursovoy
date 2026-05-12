const STORAGE_KEYS = {
  CART: "techlab_cart",
  AUTH: "techlab_auth",
  USER: "techlab_user",
  PROMO: "techlab_promo",
};

function readJSON(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function createPromo() {
  const discount = 5 + Math.floor(Math.random() * 21);
  const code = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SALE${discount}-${code}`;
}

window.AppStore = {
  getCart() {
    return readJSON(STORAGE_KEYS.CART, []);
  },
  saveCart(cart) {
    writeJSON(STORAGE_KEYS.CART, cart);
  },
  addToCart(item) {
    const cart = this.getCart();
    const idx = cart.findIndex((c) => c.id === item.id && c.color === item.color);
    if (idx > -1) cart[idx].qty += 1;
    else cart.push({ ...item, qty: 1 });
    this.saveCart(cart);
  },
  updateQty(id, color, diff) {
    const cart = this.getCart().map((item) => {
      if (item.id === id && item.color === color) {
        return { ...item, qty: Math.max(1, item.qty + diff) };
      }
      return item;
    });
    this.saveCart(cart);
  },
  removeFromCart(id, color) {
    const cart = this.getCart().filter((item) => !(item.id === id && item.color === color));
    this.saveCart(cart);
  },
  getAuth() {
    return readJSON(STORAGE_KEYS.AUTH, { isLoggedIn: false });
  },
  setAuth(auth) {
    writeJSON(STORAGE_KEYS.AUTH, auth);
  },
  getUser() {
    return readJSON(STORAGE_KEYS.USER, null);
  },
  setUser(user) {
    writeJSON(STORAGE_KEYS.USER, user);
  },
  getPromo() {
    let promo = localStorage.getItem(STORAGE_KEYS.PROMO);
    if (!promo) {
      promo = createPromo();
      localStorage.setItem(STORAGE_KEYS.PROMO, promo);
    }
    return promo;
  },
  generatePromo() {
    const promo = createPromo();
    localStorage.setItem(STORAGE_KEYS.PROMO, promo);
    return promo;
  },
};
