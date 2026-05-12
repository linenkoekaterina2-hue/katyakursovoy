const burger = document.getElementById("burger");
const mobilePanel = document.getElementById("mobilePanel");
const searchToggle = document.getElementById("searchToggle");
const searchBox = document.getElementById("searchBox");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const searchResults = document.getElementById("searchResults");

if (burger && mobilePanel) {
  burger.addEventListener("click", () => {
    mobilePanel.classList.toggle("open");
  });
}

if (searchToggle && searchBox) {
  searchToggle.addEventListener("click", () => {
    searchBox.classList.toggle("open");
  });
}

const productNodes = Array.from(document.querySelectorAll("[data-product]"));
function performSearch() {
  if (!searchInput || !searchResults) return;
  const q = searchInput.value.toLowerCase().trim();
  searchResults.innerHTML = "";
  if (!q) return;
  const found = productNodes.filter((n) => n.dataset.product.toLowerCase().includes(q));
  if (!found.length) {
    searchResults.textContent = "Ничего не найдено";
    return;
  }
  const ul = document.createElement("ul");
  found.forEach((n) => {
    const li = document.createElement("li");
    li.textContent = n.dataset.product;
    ul.appendChild(li);
  });
  searchResults.appendChild(ul);
}

if (searchBtn) searchBtn.addEventListener("click", performSearch);
if (searchInput) {
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      performSearch();
    }
  });
}

document.querySelectorAll("form").forEach((form) => {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const status = form.querySelector(".status");
    if (status) {
      status.textContent = "Данные отправлены";
    } else {
      alert("Форма отправлена");
    }
  });
});

document.querySelectorAll(".to-cart").forEach((btn) => {
  btn.addEventListener("click", () => {
    btn.textContent = "Добавлено";
  });
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add("show");
  });
});
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
