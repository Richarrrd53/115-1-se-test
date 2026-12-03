const API_BASE = "";

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("aero_user") || "null");
  } catch {
    return null;
  }
}

function renderUserPanel() {
  const container = document.getElementById("user-panel");
  if (!container) return;

  const user = getCurrentUser();
  if (user) {
    container.innerHTML = `
      <span>登入中：<strong>${user.display_name}</strong> (${user.role})</span>
      <button type="button" id="btn-logout">登出</button>
    `;
    document.getElementById("btn-logout").addEventListener("click", () => {
      localStorage.removeItem("aero_user");
      window.location.reload();
    });
  } else {
    container.innerHTML = `
      <input type="text" id="login-user" placeholder="帳號" value="jack" />
      <input type="password" id="login-pass" placeholder="密碼" value="aero123" />
      <button type="button" id="btn-login">登入</button>
    `;
    document.getElementById("btn-login").addEventListener("click", async () => {
      const username = document.getElementById("login-user").value;
      const password = document.getElementById("login-pass").value;
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        alert("登入失敗：請檢查帳號密碼");
        return;
      }
      const userData = await res.json();
      localStorage.setItem("aero_user", JSON.stringify(userData));
      window.location.reload();
    });
  }
}
