function setupAuthPage() {
  const authBlock = document.getElementById("authBlock");
  const profileBlock = document.getElementById("profileBlock");
  if (!authBlock || !profileBlock) return;

  const auth = AppStore.getAuth();
  const user = AppStore.getUser();

  authBlock.style.display = auth.isLoggedIn ? "none" : "grid";
  profileBlock.style.display = auth.isLoggedIn ? "block" : "none";

  const fillProfileForm = (profileUser) => {
    const profileForm = document.getElementById("profileForm");
    if (!profileForm || !profileUser) return;
    const nameOut = profileForm.querySelector("[name='name']");
    const phoneOut = profileForm.querySelector("[name='phone']");
    const emailOut = profileForm.querySelector("[name='email']");
    const addressOut = profileForm.querySelector("[name='address']");
    if (nameOut) nameOut.value = profileUser.name || "";
    if (phoneOut) phoneOut.value = profileUser.phone || "";
    if (emailOut) emailOut.value = profileUser.email || "";
    if (addressOut) addressOut.value = profileUser.address || "";
  };

  if (auth.isLoggedIn && user) fillProfileForm(user);

  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = loginForm.querySelector("[name='email']").value.trim();
      const pass = loginForm.querySelector("[name='password']").value.trim();
      const savedUser = AppStore.getUser();
      const status = loginForm.querySelector(".status");
      if (!savedUser || savedUser.email !== email || savedUser.password !== pass) {
        if (status) status.textContent = "Неверные данные входа";
        return;
      }
      AppStore.setAuth({ isLoggedIn: true });
      location.href = "profile.html";
    });
  }

  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = registerForm.querySelector("[name='name']").value.trim();
      const phone = registerForm.querySelector("[name='phone']").value.trim();
      const email = registerForm.querySelector("[name='email']").value.trim();
      const password = registerForm.querySelector("[name='password']").value.trim();
      const repeat = registerForm.querySelector("[name='repeat']").value.trim();
      const status = registerForm.querySelector(".status");
      if (password.length < 4 || password !== repeat) {
        if (status) status.textContent = "Пароли не совпадают";
        return;
      }
      AppStore.setUser({ name, phone, email, password, address: "" });
      AppStore.setAuth({ isLoggedIn: true });
      location.href = "profile.html";
    });
  }

  const profileForm = document.getElementById("profileForm");
  if (profileForm) {
    profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const current = AppStore.getUser() || {};
      const updated = {
        ...current,
        name: profileForm.querySelector("[name='name']").value.trim(),
        phone: profileForm.querySelector("[name='phone']").value.trim(),
        email: profileForm.querySelector("[name='email']").value.trim(),
        address: profileForm.querySelector("[name='address']").value.trim(),
      };
      AppStore.setUser(updated);
      fillProfileForm(updated);
    });
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      AppStore.setAuth({ isLoggedIn: false });
      location.reload();
    });
  }
}

setupAuthPage();
