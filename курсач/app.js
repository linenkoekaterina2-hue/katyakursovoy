function showToast(message) {
  let el = document.getElementById("siteToast");
  if (!el) {
    el = document.createElement("div");
    el.id = "siteToast";
    el.className = "site-toast";
    el.setAttribute("role", "status");
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add("site-toast--show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("site-toast--show"), 2400);
}

function ensureSiteModal() {
  if (document.getElementById("siteModal")) return;
  const wrap = document.createElement("div");
  wrap.id = "siteModal";
  wrap.className = "site-modal";
  wrap.setAttribute("hidden", "");
  wrap.setAttribute("aria-modal", "true");
  wrap.innerHTML = `
    <div class="site-modal__backdrop" data-modal-close tabindex="-1"></div>
    <div class="site-modal__panel" role="document">
      <button type="button" class="site-modal__x" aria-label="Закрыть">×</button>
      <div class="site-modal__body" id="siteModalBody"></div>
    </div>`;
  document.body.appendChild(wrap);
  wrap.querySelector("[data-modal-close]").addEventListener("click", closeSiteModal);
  wrap.querySelector(".site-modal__x").addEventListener("click", closeSiteModal);
}

function openSiteModal(htmlString) {
  ensureSiteModal();
  const wrap = document.getElementById("siteModal");
  const body = document.getElementById("siteModalBody");
  if (!wrap || !body) return;
  body.innerHTML = htmlString;
  wrap.removeAttribute("hidden");
  document.body.classList.add("modal-open");
  const firstFocus = body.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
  if (firstFocus) firstFocus.focus();
  body.querySelectorAll("form[data-modal-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      closeSiteModal();
      showToast("Заявка принята — мы перезвоним вам.");
    });
  });
}

function closeSiteModal() {
  const wrap = document.getElementById("siteModal");
  if (!wrap) return;
  wrap.setAttribute("hidden", "");
  document.body.classList.remove("modal-open");
}

function modalHelpHtml() {
  return `
    <h3 class="site-modal__title">Горячие клавиши</h3>
    <ul class="site-modal__list">
      <li><kbd>/</kbd> или <kbd>Ctrl</kbd> + <kbd>K</kbd> — поиск по странице</li>
      <li><kbd>?</kbd> или <kbd>F1</kbd> — эта справка</li>
      <li><kbd>Esc</kbd> — закрыть поиск, меню или окно</li>
      <li><kbd>Alt</kbd> + <kbd>H</kbd> — на главную</li>
    </ul>
    <p class="site-modal__muted">Подсказка: на тач-экранах откройте меню ☰.</p>`;
}

function modalCallbackHtml() {
  return `
    <h3 class="site-modal__title">Обратный звонок</h3>
    <form data-modal-form class="site-modal__form">
      <label>Имя<input name="n" required autocomplete="name" /></label>
      <label>Телефон<input name="p" required type="tel" autocomplete="tel" /></label>
      <button type="submit">Жду звонка</button>
    </form>`;
}

function setupCommonUI() {
  ensureSiteModal();

  const burger = document.getElementById("burger");
  const mobilePanel = document.getElementById("mobilePanel");
  const searchToggle = document.getElementById("searchToggle");
  const searchBox = document.getElementById("searchBox");
  const searchInput = document.getElementById("searchInput");
  const searchBtn = document.getElementById("searchBtn");
  const searchResults = document.getElementById("searchResults");
  const progress = document.getElementById("progress");
  const promo = document.getElementById("promoCode");

  if (promo) promo.textContent = AppStore.getPromo();
  if (burger && mobilePanel) burger.addEventListener("click", () => mobilePanel.classList.toggle("open"));
  if (mobilePanel) {
    mobilePanel.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => mobilePanel.classList.remove("open"));
    });
  }
  if (searchToggle && searchBox) searchToggle.addEventListener("click", () => searchBox.classList.toggle("open"));

  function runSearch() {
    if (!searchInput || !searchResults) return;
    const q = searchInput.value.toLowerCase().trim();
    const nodes = Array.from(document.querySelectorAll("[data-product]"));
    searchResults.innerHTML = "";
    if (!q) return;
    const found = nodes.filter((n) => (n.dataset.product || "").toLowerCase().includes(q));
    searchResults.textContent = found.length ? found.map((f) => f.dataset.product).join(" | ") : "Ничего не найдено";
  }
  if (searchBtn) searchBtn.addEventListener("click", runSearch);
  if (searchInput) searchInput.addEventListener("keydown", (e) => e.key === "Enter" && (e.preventDefault(), runSearch()));

  window.addEventListener("scroll", () => {
    if (!progress) return;
    const h = document.documentElement;
    const denom = h.scrollHeight - h.clientHeight;
    const scrolled = denom > 0 ? (h.scrollTop / denom) * 100 : 0;
    progress.style.width = `${Math.min(scrolled, 100)}%`;
  });

  const bg = document.getElementById("interactiveBg");
  if (bg) {
    window.addEventListener("mousemove", (e) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      bg.style.setProperty("--x", `${x}%`);
      bg.style.setProperty("--y", `${y}%`);
    });
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add("show"));
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

  document.querySelectorAll("form").forEach((form) => {
    if (form.id === "loginForm" || form.id === "registerForm" || form.id === "profileForm") return;
    if (form.hasAttribute("data-modal-form")) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const status = form.querySelector(".status");
      if (status) status.textContent = "Заявка отправлена";
    });
  });

  setupHotkeys(searchInput, searchBox, mobilePanel);
  setupFabCallback();
}

function setupHotkeys(searchInput, searchBox, mobilePanel) {
  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    const inField = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target.isContentEditable;
    const helpKey = e.key === "?" || (e.shiftKey && e.key === "/");

    if (e.key === "Escape") {
      closeSiteModal();
      if (searchBox) searchBox.classList.remove("open");
      if (mobilePanel) mobilePanel.classList.remove("open");
      return;
    }

    if ((e.key === "/" || (e.ctrlKey && e.key.toLowerCase() === "k")) && !inField) {
      e.preventDefault();
      if (searchBox) searchBox.classList.add("open");
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
      return;
    }

    if (helpKey && !inField) {
      e.preventDefault();
      openSiteModal(modalHelpHtml());
      return;
    }

    if (e.key === "F1") {
      e.preventDefault();
      openSiteModal(modalHelpHtml());
      return;
    }

    if (e.altKey && e.key.toLowerCase() === "h" && !inField) {
      e.preventDefault();
      window.location.href = "index.html";
    }
  });
}

function setupFabCallback() {
  if (document.getElementById("fabCallback")) return;
  const b = document.createElement("button");
  b.type = "button";
  b.id = "fabCallback";
  b.className = "fab-callback";
  b.setAttribute("aria-label", "Заказать обратный звонок");
  b.textContent = "📞";
  b.addEventListener("click", () => openSiteModal(modalCallbackHtml()));
  document.body.appendChild(b);
}

function setupFormProgressAll() {
  document.querySelectorAll("form[data-form-progress]").forEach((form) => {
    const fill = form.querySelector(".form-progress__fill");
    const pct = form.querySelector(".form-progress__pct");
    if (!fill || !pct) return;
    const fields = form.querySelectorAll("input[required], textarea[required], select[required]");
    const update = () => {
      const total = fields.length || 1;
      let ok = 0;
      fields.forEach((el) => {
        if (el.type === "checkbox") {
          if (el.checked) ok += 1;
        } else if (String(el.value || "").trim()) ok += 1;
      });
      const p = Math.min(100, Math.round((ok / total) * 100));
      fill.style.width = `${p}%`;
      pct.textContent = `${p}%`;
    };
    form.addEventListener("input", update);
    form.addEventListener("change", update);
    update();
  });
}

function setupHeroVideoVisibility() {
  const v = document.querySelector(".hero-full video");
  if (!v) return;
  const sync = () => {
    if (document.hidden) {
      v.pause();
    } else {
      v.play().catch(() => {});
    }
  };
  document.addEventListener("visibilitychange", sync);
  sync();
}

function setupLazyFeedMount() {
  const mount = document.getElementById("lazyFeedMount");
  if (!mount || mount.dataset.loaded === "1") return;
  const section = document.getElementById("lazyFeedSection");
  const target = section || mount;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        mount.innerHTML = '<p class="lazy-feed__loading">Загрузка…</p>';
        window.setTimeout(() => {
          mount.dataset.loaded = "1";
          mount.innerHTML = `
            <div class="lazy-feed__content reveal show">
              <p><strong>Совет дня:</strong> сравнивайте комплектации по памяти и гарантии — так проще выбрать модель под задачи.</p>
              <p>Рекомендуем заглянуть в <a href="catalog.html">каталог</a> и добавить понравившееся в корзину — она сохраняется между визитами.</p>
            </div>`;
        }, 500);
      });
    },
    { rootMargin: "80px 0px", threshold: 0.05 },
  );
  io.observe(target);
}

const QUOTES_OF_DAY = [
  "Качество сервиса решает — техника вторична, доверие первично.",
  "Хороший гаджет — тот, который исчезает из головы: работает и не мешает.",
  "Сравнивайте не только цену, но и условия гарантии и поддержки.",
  "Апгрейд разумен, когда старый девайс начинает стоить вам времени.",
  "Безопасность данных важнее модного чехла.",
];

function pickQuoteByDate() {
  const day = new Date().toISOString().slice(0, 10);
  let n = 2166136261;
  for (let i = 0; i < day.length; i += 1) n = Math.imul(n ^ day.charCodeAt(i), 16777619);
  return QUOTES_OF_DAY[Math.abs(n) % QUOTES_OF_DAY.length];
}

function setupQuoteOfDay() {
  const el = document.getElementById("quoteOfDay");
  if (!el) return;
  el.textContent = pickQuoteByDate();
}

function setupHomeExtras() {
  const promoOutput = document.getElementById("promoOutput");
  const promoBtn = document.getElementById("generatePromoBtn");
  const copyBtn = document.getElementById("copyPromoBtn");
  if (!promoOutput || !promoBtn) return;

  const syncPromoText = (value) => {
    promoOutput.textContent = value;
    const promoChip = document.getElementById("promoCode");
    if (promoChip) promoChip.textContent = value;
  };

  syncPromoText(AppStore.getPromo());
  promoBtn.addEventListener("click", () => {
    syncPromoText(AppStore.generatePromo());
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const text = promoOutput.textContent.trim();
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast("Промокод скопирован");
      } catch {
        showToast("Не удалось скопировать — выделите текст вручную");
      }
    });
  }
}

function setupCatalogInteractions() {
  const cards = document.querySelectorAll("[data-id]");
  cards.forEach((card) => {
    const dots = card.querySelectorAll(".dot");
    let selectedColor = card.dataset.defaultColor || "default";
    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        dots.forEach((d) => d.classList.remove("selected"));
        dot.classList.add("selected");
        selectedColor = dot.dataset.color;
      });
    });
    const btn = card.querySelector(".to-cart");
    if (btn) {
      btn.addEventListener("click", () => {
        AppStore.addToCart({
          id: card.dataset.id,
          name: card.dataset.product,
          price: Number(card.dataset.price),
          color: selectedColor,
          image: card.dataset.image,
        });
        btn.textContent = "Добавлено";
      });
    }
  });
}

function renderCart() {
  const cartList = document.getElementById("cartList");
  const cartTotal = document.getElementById("cartTotal");
  const cartCount = document.getElementById("cartCount");
  const payTotal = document.getElementById("payTotal");
  if (!cartList) return;

  const cart = AppStore.getCart();
  cartList.innerHTML = "";
  if (!cart.length) {
    cartList.innerHTML = '<div class="cart-empty">Корзина пока пустая</div>';
  } else {
    cart.forEach((item) => {
      const row = document.createElement("article");
      row.className = "cart-item";
      row.innerHTML = `
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
        <div><b>${item.name}</b><div>${item.price.toLocaleString("ru-RU")} р.</div><small>Цвет: ${item.color}</small></div>
        <div class="qty">
          <button data-act="minus">-</button><span>${item.qty}</span><button data-act="plus">+</button>
        </div>
        <button data-act="remove">x</button>
      `;
      row.querySelector("[data-act='minus']").addEventListener("click", () => { AppStore.updateQty(item.id, item.color, -1); renderCart(); });
      row.querySelector("[data-act='plus']").addEventListener("click", () => { AppStore.updateQty(item.id, item.color, 1); renderCart(); });
      row.querySelector("[data-act='remove']").addEventListener("click", () => { AppStore.removeFromCart(item.id, item.color); renderCart(); });
      cartList.appendChild(row);
    });
  }
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const total = cart.reduce((s, i) => s + i.qty * i.price, 0);
  if (cartCount) cartCount.textContent = `${count} товара`;
  if (cartTotal) cartTotal.textContent = `${total.toLocaleString("ru-RU")} р`;
  if (payTotal) payTotal.textContent = `${total.toLocaleString("ru-RU")} р`;
}

function setupPreloader() {
  const preloader = document.getElementById("preloader");
  if (!preloader) return;
  const minVisibleMs = 420;
  const maxWaitMs = 2800;
  const t0 = performance.now();
  let finished = false;
  const capTimer = setTimeout(hide, maxWaitMs);

  function hide() {
    if (finished) return;
    finished = true;
    clearTimeout(capTimer);
    const elapsed = performance.now() - t0;
    const wait = Math.max(0, minVisibleMs - elapsed);
    setTimeout(() => {
      preloader.classList.add("is-done");
      document.body.classList.remove("preloader-active");
    }, wait);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", hide, { once: true });
  } else {
    requestAnimationFrame(hide);
  }
}

function setupHomeHeroScroll() {
  const btn = document.getElementById("scrollPastHero");
  const target = document.getElementById("homeContent");
  if (!btn || !target) return;
  btn.addEventListener("click", () => {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

function setupHomeTopbarScroll() {
  const bar = document.querySelector(".topbar--home");
  const hero = document.querySelector(".hero-full");
  if (!bar || !hero) return;
  const onScroll = () => {
    bar.classList.toggle("is-scrolled", window.scrollY > hero.offsetHeight * 0.28);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

setupPreloader();
setupHomeHeroScroll();
setupHomeTopbarScroll();
setupHeroVideoVisibility();
setupCommonUI();
setupFormProgressAll();
setupLazyFeedMount();
setupQuoteOfDay();
setupCatalogInteractions();
renderCart();
setupHomeExtras();
